import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, IsNull, Repository, type EntityManager } from 'typeorm';
import type { AuthUser } from '../../common/interfaces/auth-user.interface';
import {
  stockLevelOf,
  toStockMovementDto,
  toStockStatusDto,
  type StockMovementDto,
  type StockStatusDto,
} from '../../common/mappers';
import { buildPage, paginate, resolvePagination, type Paginated } from '../../common/utils/pagination';
import { newId } from '../../common/utils/id';
import { parseIsoDate } from '../../common/utils/dates';
import { Vela, StockMovement, User, type StockMovementType } from '../../entities';
import type {
  CreateMovementDto,
  ListMovementsQueryDto,
  StockStatusQueryDto,
} from './dto/inventory.dto';

export interface StockChangeActor {
  id: string;
  name: string;
}

export interface StockChange {
  velaId: string;
  type: StockMovementType;
  /** Variación firmada aplicada al stock. */
  delta: number;
  reason: string;
  note?: string;
  actor: StockChangeActor;
}

/**
 * ÚNICA puerta de variación del stock. Ventas, anulaciones, ajustes manuales y
 * la edición de velas pasan por `applyChanges` para dejar trazabilidad.
 */
@Injectable()
export class InventoryService {
  constructor(
    @InjectRepository(Vela) private readonly velas: Repository<Vela>,
    @InjectRepository(StockMovement) private readonly movements: Repository<StockMovement>,
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly dataSource: DataSource,
  ) {}

  async registerMovement(
    input: CreateMovementDto,
    actor: StockChangeActor,
  ): Promise<StockMovementDto> {
    if (!Number.isInteger(input.quantity) || input.quantity <= 0) {
      throw new BadRequestException('La cantidad debe ser un entero mayor a 0.');
    }
    if (input.type === 'ajuste' && !input.direction) {
      throw new BadRequestException('Indica si el ajuste suma o resta unidades.');
    }

    const sign =
      input.type === 'salida' || (input.type === 'ajuste' && input.direction === 'restar')
        ? -1
        : 1;

    return this.dataSource.transaction(async (manager) => {
      const [movement] = await this.applyChanges(
        [
          {
            velaId: input.velaId,
            type: input.type,
            delta: sign * input.quantity,
            reason: input.reason,
            note: input.note,
            actor,
          },
        ],
        manager,
      );
      if (!movement) {
        throw new NotFoundException('No pudimos registrar el movimiento.');
      }
      const vela = await manager.getRepository(Vela).findOneByOrFail({
        id: movement.velaId,
      });
      return toStockMovementDto(movement, vela.name, actor.name);
    });
  }

  /**
   * Aplica uno o varios cambios de stock de forma atómica. Si se pasa un
   * manager, participa de la transacción del llamador (ventas, anulaciones).
   */
  async applyChanges(
    changes: StockChange[],
    manager?: EntityManager,
  ): Promise<StockMovement[]> {
    if (changes.length === 0) return [];

    const velaRepo = manager ? manager.getRepository(Vela) : this.velas;
    const movementRepo = manager ? manager.getRepository(StockMovement) : this.movements;
    const now = new Date();
    const cache = new Map<string, Vela>();
    const created: StockMovement[] = [];

    for (const change of changes) {
      if (!Number.isInteger(change.delta) || change.delta === 0) {
        throw new BadRequestException(
          'La cantidad del movimiento debe ser un entero distinto de 0.',
        );
      }
      if (change.reason.trim().length < 3) {
        throw new BadRequestException('Escribe el motivo del movimiento (mínimo 3 caracteres).');
      }

      let vela = cache.get(change.velaId);
      if (!vela) {
        const found = await velaRepo.findOne({ where: { id: change.velaId } });
        if (!found) throw new NotFoundException('No encontramos esa vela en el catálogo.');
        vela = found;
      }

      const previousStock = vela.stock;
      const newStock = previousStock + change.delta;
      if (newStock < 0) {
        throw new ConflictException(
          `No puedes restar ${Math.abs(change.delta)} unidades de "${vela.name}": el stock actual es ${previousStock}.`,
        );
      }

      vela.stock = newStock;
      vela.updatedAt = now;
      await velaRepo.save(vela);
      cache.set(vela.id, vela);

      const movement = movementRepo.create({
        id: newId(),
        velaId: vela.id,
        userId: change.actor.id || null,
        type: change.type,
        quantity: Math.abs(change.delta),
        delta: change.delta,
        previousStock,
        newStock,
        reason: change.reason.trim().slice(0, 120),
        note: change.note?.trim() ? change.note.trim().slice(0, 255) : null,
        createdAt: now,
      });
      created.push(await movementRepo.save(movement));
    }

    return created;
  }

  async listMovements(query: ListMovementsQueryDto): Promise<Paginated<StockMovementDto>> {
    const builder = this.movements.createQueryBuilder('movement');
    if (query.velaId) {
      builder.andWhere('movement.velaId = :velaId', { velaId: query.velaId });
    }
    if (query.type) {
      builder.andWhere('movement.type = :type', { type: query.type });
    }
    if (query.userId) {
      builder.andWhere('movement.userId = :userId', { userId: query.userId });
    }
    const from = parseIsoDate(query.from, 'La fecha inicial');
    if (from) builder.andWhere('movement.createdAt >= :from', { from });
    const to = parseIsoDate(query.to, 'La fecha final');
    if (to) builder.andWhere('movement.createdAt <= :to', { to });

    const total = await builder.getCount();
    const meta = resolvePagination(total, query.page, query.pageSize, 15);
    const rows = await builder
      .orderBy('movement.createdAt', 'DESC')
      .skip(meta.skip)
      .take(meta.pageSize)
      .getMany();

    return buildPage(await this.withNames(rows), total, meta);
  }

  async listByVela(velaId: string): Promise<StockMovementDto[]> {
    const rows = await this.movements.find({
      where: { velaId },
      order: { createdAt: 'DESC' },
    });
    return this.withNames(rows);
  }

  async getStockStatus(query: StockStatusQueryDto): Promise<Paginated<StockStatusDto>> {
    const rows = await this.velas.find({
      where: query.includeDeleted ? {} : { deletedAt: IsNull() },
    });
    let items = rows.map(toStockStatusDto);
    if (query.state) {
      items = items.filter((item) => item.state === query.state);
    }
    const search = query.search?.trim().toLowerCase();
    if (search) {
      items = items.filter((item) =>
        `${item.name} ${item.category}`.toLowerCase().includes(search),
      );
    }
    items = items.sort(
      (a, b) => a.stock - b.stock || a.name.localeCompare(b.name, 'es'),
    );
    return paginate(items, query.page ?? 1, query.pageSize ?? 15);
  }

  private async withNames(rows: StockMovement[]): Promise<StockMovementDto[]> {
    if (rows.length === 0) return [];
    const velaIds = [...new Set(rows.map((row) => row.velaId))];
    const userIds = [...new Set(rows.map((row) => row.userId).filter(Boolean) as string[])];

    const [velas, users] = await Promise.all([
      this.velas.find({ where: { id: In(velaIds) } }),
      userIds.length ? this.users.find({ where: { id: In(userIds) } }) : Promise.resolve([]),
    ]);
    const nombreVelas = new Map(velas.map((vela) => [vela.id, vela.name]));
    const userNames = new Map(users.map((user) => [user.id, user.fullName]));

    return rows.map((row) =>
      toStockMovementDto(
        row,
        nombreVelas.get(row.velaId) ?? 'Vela eliminada',
        row.userId ? userNames.get(row.userId) : undefined,
      ),
    );
  }

  /** Atajo usado por ventas para construir el actor desde el JWT. */
  static actorOf(user: AuthUser): StockChangeActor {
    return { id: user.id, name: user.fullName };
  }
}

export { stockLevelOf };
