import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository, type EntityManager } from 'typeorm';
import type { AuthUser } from '../../common/interfaces/auth-user.interface';
import { toSaleDto, type SaleDto, type SaleItemDto } from '../../common/mappers';
import { laPazDayRange } from '../../common/utils/datetime';
import { parseIsoDate } from '../../common/utils/dates';
import { newId } from '../../common/utils/id';
import { roundMoney } from '../../common/utils/money';
import { buildPage, resolvePagination, type Paginated } from '../../common/utils/pagination';
import { Vela, Sale, SaleItem } from '../../entities';
import { InventoryService, type StockChange, type StockChangeActor } from '../inventory/inventory.service';
import type { CreateSaleDto, ListSalesQueryDto } from './dto/sales.dto';

export interface TodaySalesSummaryDto {
  date: string;
  salesCount: number;
  candlesSold: number;
  total: number;
  sales: SaleDto[];
}

@Injectable()
export class SalesService {
  constructor(
    @InjectRepository(Sale) private readonly sales: Repository<Sale>,
    @InjectRepository(SaleItem) private readonly saleItems: Repository<SaleItem>,
    @InjectRepository(Vela) private readonly velas: Repository<Vela>,
    private readonly inventoryService: InventoryService,
    private readonly dataSource: DataSource,
  ) {}

  async create(input: CreateSaleDto, user: AuthUser): Promise<SaleDto> {
    const quantities = new Map<string, number>();
    input.items.forEach((item) => {
      if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
        throw new BadRequestException('Cada cantidad debe ser un entero mayor a 0.');
      }
      quantities.set(item.velaId, (quantities.get(item.velaId) ?? 0) + item.quantity);
    });

    const actor: StockChangeActor = { id: user.id, name: user.fullName };

    for (let attempt = 0; attempt < 5; attempt += 1) {
      try {
        const result = await this.dataSource.transaction(async (manager) => {
          const ids = [...quantities.keys()];
          const velas = await manager
            .getRepository(Vela)
            .find({ where: { id: In(ids) } });
          const byId = new Map(velas.map((vela) => [vela.id, vela]));

          const items: SaleItemDto[] = [];
          const changes: StockChange[] = [];
          quantities.forEach((quantity, velaId) => {
            const vela = byId.get(velaId);
            if (!vela) {
              throw new NotFoundException('Una de las velas ya no existe en el catálogo.');
            }
            if (!vela.active) {
              throw new BadRequestException(`"${vela.name}" no está disponible para la venta.`);
            }
            if (quantity > vela.stock) {
              throw new ConflictException(
                `No hay stock suficiente de "${vela.name}". Disponible: ${vela.stock}.`,
              );
            }
            items.push({
              candleId: vela.id,
              candleName: vela.name,
              category: this.apiCategoryOf(vela),
              quantity,
              unitPrice: Number(vela.price),
              subtotal: roundMoney(Number(vela.price) * quantity),
            });
            changes.push({
              velaId: vela.id,
              type: 'venta' as const,
              delta: -quantity,
              reason: '',
              actor,
            });
          });

          const code = await this.nextCode(manager);
          const now = new Date();
          const total = roundMoney(items.reduce((sum, item) => sum + item.subtotal, 0));
          const sale = manager.create(Sale, {
            id: newId(),
            code,
            sellerId: user.id,
            sellerName: user.fullName,
            total,
            paymentMethod: input.paymentMethod,
            note: input.note?.trim().slice(0, 255) ?? '',
            status: 'completed',
            voidedAt: null,
            voidedBy: null,
            voidedByName: null,
            createdAt: now,
          });
          await manager.getRepository(Sale).save(sale);

          const itemRows = items.map((item) =>
            manager.create(SaleItem, {
              id: newId(),
              saleId: sale.id,
              velaId: item.candleId,
              nombreVela: item.candleName,
              category: item.category,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              subtotal: item.subtotal,
            }),
          );
          await manager.getRepository(SaleItem).save(itemRows);

          changes.forEach((change) => {
            change.reason = `Venta ${code}`;
          });
          await this.inventoryService.applyChanges(changes, manager);

          return { sale, itemRows };
        });

        return toSaleDto(result.sale, result.itemRows);
      } catch (error) {
        if (attempt < 4 && this.isDuplicate(error)) continue;
        throw error;
      }
    }

    throw new ConflictException('No pudimos generar el código de la venta. Intenta nuevamente.');
  }

  async list(query: ListSalesQueryDto, user: AuthUser): Promise<Paginated<SaleDto>> {
    const builder = this.sales.createQueryBuilder('sale');

    if (user.role === 'seller') {
      builder.andWhere('sale.sellerId = :sellerId', { sellerId: user.id });
    } else if (query.sellerId) {
      builder.andWhere('sale.sellerId = :sellerId', { sellerId: query.sellerId });
    }

    const status = query.status ?? 'all';
    if (status !== 'all') {
      builder.andWhere('sale.status = :status', { status });
    }

    const from = parseIsoDate(query.from, 'La fecha inicial');
    if (from) builder.andWhere('sale.createdAt >= :from', { from });
    const to = parseIsoDate(query.to, 'La fecha final');
    if (to) builder.andWhere('sale.createdAt <= :to', { to });

    const search = query.search?.trim().toLowerCase();
    if (search) {
      builder.andWhere(
        '(LOWER(sale.code) LIKE :search OR LOWER(sale.sellerName) LIKE :search OR LOWER(sale.note) LIKE :search OR EXISTS (SELECT 1 FROM detalle_ventas item WHERE item.venta_id = sale.id AND LOWER(item.nombre_vela) LIKE :search))',
        { search: `%${search}%` },
      );
    }

    const total = await builder.getCount();
    const meta = resolvePagination(total, query.page, query.pageSize, 15);
    const rows = await builder
      .orderBy('sale.createdAt', 'DESC')
      .skip(meta.skip)
      .take(meta.pageSize)
      .getMany();

    return buildPage(await this.withItems(rows), total, meta);
  }

  async getById(id: string, user: AuthUser): Promise<SaleDto> {
    const sale = await this.sales.findOne({ where: { id } });
    if (!sale) throw new NotFoundException('No encontramos esa venta.');
    if (user.role === 'seller' && sale.sellerId !== user.id) {
      throw new ForbiddenException('No tienes permiso para ver esta venta.');
    }
    const items = await this.saleItems.find({ where: { saleId: id } });
    return toSaleDto(sale, items);
  }

  async listToday(user: AuthUser): Promise<TodaySalesSummaryDto> {
    const range = laPazDayRange();
    const rows = await this.sales
      .createQueryBuilder('sale')
      .where('sale.sellerId = :sellerId', { sellerId: user.id })
      .andWhere('sale.createdAt >= :from', { from: range.start })
      .andWhere('sale.createdAt <= :to', { to: range.end })
      .orderBy('sale.createdAt', 'DESC')
      .getMany();

    const sales = await this.withItems(rows);
    const completed = sales.filter((sale) => sale.status === 'completed');
    return {
      date: range.dateKey,
      salesCount: completed.length,
      candlesSold: completed.reduce(
        (sum, sale) => sum + sale.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
        0,
      ),
      total: roundMoney(completed.reduce((sum, sale) => sum + sale.total, 0)),
      sales,
    };
  }

  async voidSale(id: string, user: AuthUser): Promise<SaleDto> {
    const actor: StockChangeActor = { id: user.id, name: user.fullName };

    return this.dataSource.transaction(async (manager) => {
      const sale = await manager.getRepository(Sale).findOne({ where: { id } });
      if (!sale) throw new NotFoundException('No encontramos esa venta.');
      if (sale.status === 'voided') {
        throw new ConflictException('Esta venta ya fue anulada.');
      }

      const items = await manager.getRepository(SaleItem).find({ where: { saleId: id } });
      const velaIds = [...new Set(items.map((item) => item.velaId))];
      const existing = velaIds.length
        ? await manager.getRepository(Vela).find({ where: { id: In(velaIds) } })
        : [];
      const existingIds = new Set(existing.map((vela) => vela.id));

      const changes = items
        .filter((item) => existingIds.has(item.velaId))
        .map((item) => ({
          velaId: item.velaId,
          type: 'anulacion' as const,
          delta: item.quantity,
          reason: `Anulación ${sale.code}`,
          actor,
        }));
      if (changes.length > 0) {
        await this.inventoryService.applyChanges(changes, manager);
      }

      const now = new Date();
      sale.status = 'voided';
      sale.voidedAt = now;
      sale.voidedBy = user.id;
      sale.voidedByName = user.fullName;
      await manager.getRepository(Sale).save(sale);

      return toSaleDto(sale, items);
    });
  }

  private async withItems(rows: Sale[]): Promise<SaleDto[]> {
    if (rows.length === 0) return [];
    const ids = rows.map((sale) => sale.id);
    const items = await this.saleItems.find({ where: { saleId: In(ids) } });
    const bySale = new Map<string, SaleItem[]>();
    items.forEach((item) => {
      const list = bySale.get(item.saleId) ?? [];
      list.push(item);
      bySale.set(item.saleId, list);
    });
    return rows.map((sale) => toSaleDto(sale, bySale.get(sale.id) ?? []));
  }

  private async nextCode(manager: EntityManager): Promise<string> {
    const raw = (await manager.query(
      "SELECT MAX(CAST(SUBSTRING(codigo, 3) AS UNSIGNED)) AS maxCode FROM ventas WHERE codigo REGEXP '^V-[0-9]+$'",
    )) as Array<{ maxCode: number | string | null }>;
    const max = Number(raw[0]?.maxCode ?? 1000);
    return `V-${(Number.isFinite(max) ? max : 1000) + 1}`;
  }

  private isDuplicate(error: unknown): boolean {
    return Boolean(
      error &&
        typeof error === 'object' &&
        (error as { code?: string }).code === 'ER_DUP_ENTRY',
    );
  }

  private apiCategoryOf(vela: Vela): SaleItemDto['category'] {
    const mapping: Record<string, SaleItemDto['category']> = {
      herbales: 'Relajante',
      amaderados: 'Amaderado',
      especiados: 'Energizante',
      dulces: 'Romántico',
      florales: 'Floral',
      citricos: 'Cítrico',
    };
    return mapping[vela.category] ?? 'Relajante';
  }
}
