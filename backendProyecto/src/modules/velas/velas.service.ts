import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { toVelaDto, type VelaDto, type StockMovementDto } from '../../common/mappers';
import {
  API_TO_DB_CATEGORY,
  VELA_CATEGORIES,
  toDbCategory,
} from '../../common/utils/category';
import { buildPage, resolvePagination, type Paginated } from '../../common/utils/pagination';
import { newId } from '../../common/utils/id';
import {
  removeLocalImage,
  storeVelaImage,
} from '../../common/utils/image-storage';
import { roundMoney } from '../../common/utils/money';
import { Vela, type VelaIllustration } from '../../entities';
import { InventoryService, type StockChangeActor } from '../inventory/inventory.service';
import type { CreateVelaDto, ListVelasQueryDto, UpdateVelaDto } from './dto/velas.dto';

interface VelaValues {
  name: string;
  aroma: string;
  category: (typeof VELA_CATEGORIES)[number];
  description: string;
  notes: string[];
  price: number;
  stock: number;
  minStock: number;
  weightGrams: number;
  burnHours: number;
  color: string;
  illustration: VelaIllustration;
  imageUrl: string | null;
  featured: boolean;
  active: boolean;
}

@Injectable()
export class VelasService {
  constructor(
    @InjectRepository(Vela) private readonly velas: Repository<Vela>,
    private readonly inventoryService: InventoryService,
    private readonly dataSource: DataSource,
  ) {}

  async list(query: ListVelasQueryDto): Promise<Paginated<VelaDto>> {
    const builder = this.velas.createQueryBuilder('vela');

    if (query.deleted === undefined || query.deleted === false) {
      builder.andWhere('vela.deletedAt IS NULL');
    } else {
      builder.andWhere('vela.deletedAt IS NOT NULL');
    }
    if (query.active !== undefined) {
      builder.andWhere('vela.active = :active', { active: query.active ? 1 : 0 });
    }
    if (query.category) {
      builder.andWhere('vela.category = :category', {
        category: toDbCategory(query.category),
      });
    }
    if (query.aroma) {
      builder.andWhere('LOWER(vela.aroma) = :aroma', {
        aroma: query.aroma.trim().toLowerCase(),
      });
    }
    if (query.featured !== undefined) {
      builder.andWhere('vela.featured = :featured', {
        featured: query.featured ? 1 : 0,
      });
    }

    const search = query.search?.trim().toLowerCase();
    if (search) {
      const matchingCategories = Object.entries(API_TO_DB_CATEGORY)
        .filter(([api]) => api.toLowerCase().includes(search))
        .map(([, db]) => db);
      const params: Record<string, unknown> = { search: `%${search}%` };
      let condition =
        '(LOWER(vela.name) LIKE :search OR LOWER(vela.aroma) LIKE :search OR LOWER(vela.description) LIKE :search OR CAST(vela.notes AS CHAR) LIKE :search';
      if (matchingCategories.length > 0) {
        condition += ' OR vela.category IN (:...categories)';
        params.categories = matchingCategories;
      }
      condition += ')';
      builder.andWhere(condition, params);
    }

    const total = await builder.getCount();
    const meta = resolvePagination(total, query.page, query.pageSize, 12);

    switch (query.sort ?? 'featured') {
      case 'price-asc':
        builder.orderBy('vela.price', 'ASC');
        break;
      case 'price-desc':
        builder.orderBy('vela.price', 'DESC');
        break;
      case 'name-asc':
        builder.orderBy('vela.name', 'ASC');
        break;
      case 'newest':
        builder.orderBy('vela.createdAt', 'DESC');
        break;
      case 'featured':
      default:
        builder
          .orderBy('vela.featured', 'DESC')
          .addOrderBy('vela.createdAt', 'DESC');
        break;
    }

    const rows = await builder.skip(meta.skip).take(meta.pageSize).getMany();
    return buildPage(rows.map(toVelaDto), total, meta);
  }

  async getById(id: string): Promise<VelaDto> {
    const vela = await this.velas.findOne({ where: { id } });
    if (!vela) throw new NotFoundException('No encontramos esa vela en el catálogo.');
    return toVelaDto(vela);
  }

  async listAromas(): Promise<string[]> {
    const rows = await this.velas
      .createQueryBuilder('vela')
      .select('vela.aroma', 'aroma')
      .where('vela.active = :active', { active: 1 })
      .andWhere('vela.deletedAt IS NULL')
      .distinct(true)
      .getRawMany<{ aroma: string }>();
    return rows
      .map((row) => row.aroma)
      .sort((a, b) => a.localeCompare(b, 'es'));
  }

  async create(input: CreateVelaDto, actor: StockChangeActor): Promise<VelaDto> {
    const values = this.normalize(input);
    this.validate(values);
    await this.ensureNameAvailable(values.name);

    const imageUrl = await storeVelaImage(input.imageUrl ?? null, null);
    const now = new Date();

    try {
      const saved = await this.dataSource.transaction(async (manager) => {
        const vela = manager.create(Vela, {
          id: newId(),
          name: values.name,
          aroma: values.aroma,
          category: toDbCategory(values.category),
          description: values.description,
          notes: values.notes,
          price: values.price,
          stock: 0,
          minStock: values.minStock,
          weightGrams: values.weightGrams,
          burnHours: values.burnHours,
          color: values.color,
          illustration: values.illustration,
          imageUrl,
          featured: values.featured,
          active: values.active,
          deletedAt: null,
          createdAt: now,
          updatedAt: now,
        });
        await manager.getRepository(Vela).save(vela);

        if (values.stock > 0) {
          await this.inventoryService.applyChanges(
            [
              {
                velaId: vela.id,
                type: 'entrada',
                delta: values.stock,
                reason: 'Stock inicial',
                note: 'Carga inicial al crear la vela.',
                actor,
              },
            ],
            manager,
          );
        }

        return manager.getRepository(Vela).findOneByOrFail({ id: vela.id });
      });
      return toVelaDto(saved);
    } catch (error) {
      await removeLocalImage(imageUrl);
      throw error;
    }
  }

  async update(
    id: string,
    input: UpdateVelaDto,
    actor: StockChangeActor,
  ): Promise<VelaDto> {
    const vela = await this.findAny(id);
    const merged = this.normalize({
      name: input.name ?? vela.name,
      aroma: input.aroma ?? vela.aroma,
      category: input.category ?? this.apiCategoryOf(vela),
      description: input.description ?? vela.description,
      notes: input.notes ?? (Array.isArray(vela.notes) ? vela.notes : []),
      price: input.price ?? Number(vela.price),
      stock: input.stock ?? vela.stock,
      minStock: input.minStock ?? vela.minStock,
      weightGrams: input.weightGrams ?? vela.weightGrams,
      burnHours: input.burnHours ?? vela.burnHours,
      color: input.color ?? vela.color,
      illustration: input.illustration ?? vela.illustration,
      imageUrl:
        input.imageUrl === undefined
          ? vela.imageUrl
          : input.imageUrl === null
            ? null
            : input.imageUrl,
      featured: input.featured ?? Boolean(vela.featured),
      active: input.active ?? Boolean(vela.active),
    });
    this.validate(merged);
    await this.ensureNameAvailable(merged.name, id);

    const nextImage =
      input.imageUrl === undefined
        ? vela.imageUrl
        : await storeVelaImage(input.imageUrl, vela.imageUrl);
    const now = new Date();
    const nextStock = input.stock;

    try {
      const saved = await this.dataSource.transaction(async (manager) => {
        const repo = manager.getRepository(Vela);
        const current = await repo.findOneByOrFail({ id });

        current.name = merged.name;
        current.aroma = merged.aroma;
        current.category = toDbCategory(merged.category);
        current.description = merged.description;
        current.notes = merged.notes;
        current.price = merged.price;
        current.minStock = merged.minStock;
        current.weightGrams = merged.weightGrams;
        current.burnHours = merged.burnHours;
        current.color = merged.color;
        current.illustration = merged.illustration;
        current.imageUrl = nextImage;
        current.featured = merged.featured;
        current.active = merged.active;
        current.updatedAt = now;
        await repo.save(current);

        if (nextStock !== undefined && nextStock !== current.stock) {
          await this.inventoryService.applyChanges(
            [
              {
                velaId: current.id,
                type: 'ajuste',
                delta: nextStock - current.stock,
                reason: 'Ajuste desde edición de vela',
                note: 'Stock corregido al editar la vela.',
                actor,
              },
            ],
            manager,
          );
        }

        return repo.findOneByOrFail({ id: current.id });
      });
      return toVelaDto(saved);
    } catch (error) {
      if (input.imageUrl !== undefined && nextImage !== vela.imageUrl) {
        await removeLocalImage(nextImage);
      }
      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    const vela = await this.findAny(id);
    if (vela.deletedAt) return;
    vela.deletedAt = new Date();
    vela.active = false;
    vela.featured = false;
    vela.updatedAt = new Date();
    await this.velas.save(vela);
  }

  async restore(id: string): Promise<VelaDto> {
    const vela = await this.findAny(id);
    if (!vela.deletedAt) {
      throw new ConflictException('Esta vela no está eliminada.');
    }
    vela.deletedAt = null;
    vela.active = true;
    vela.updatedAt = new Date();
    return toVelaDto(await this.velas.save(vela));
  }

  async listStockMovements(velaId: string): Promise<StockMovementDto[]> {
    await this.findAny(velaId);
    return this.inventoryService.listByVela(velaId);
  }

  private async findAny(id: string): Promise<Vela> {
    const vela = await this.velas.findOne({ where: { id } });
    if (!vela) throw new NotFoundException('No encontramos esa vela en el catálogo.');
    return vela;
  }

  private async ensureNameAvailable(name: string, exceptId?: string): Promise<void> {
    const builder = this.velas
      .createQueryBuilder('vela')
      .where('LOWER(vela.name) = :name', { name: name.trim().toLowerCase() });
    if (exceptId) builder.andWhere('vela.id <> :exceptId', { exceptId });
    if (await builder.getExists()) {
      throw new ConflictException('Ya existe una vela con ese nombre.');
    }
  }

  private apiCategoryOf(vela: Vela): (typeof VELA_CATEGORIES)[number] {
    const found = Object.entries(API_TO_DB_CATEGORY).find(
      ([, db]) => db === vela.category,
    );
    return (found?.[0] as (typeof VELA_CATEGORIES)[number]) ?? 'Relajante';
  }

  private normalize(input: CreateVelaDto): VelaValues {
    return {
      name: input.name.trim(),
      aroma: input.aroma.trim(),
      category: input.category,
      description: input.description.trim(),
      notes: input.notes.map((note) => note.trim()).filter(Boolean),
      price: roundMoney(input.price),
      stock: input.stock,
      minStock: input.minStock,
      weightGrams: input.weightGrams,
      burnHours: input.burnHours,
      color: input.color.toLowerCase(),
      illustration: input.illustration,
      imageUrl: input.imageUrl ?? null,
      featured: input.featured ?? false,
      active: input.active ?? true,
    };
  }

  private validate(input: VelaValues): void {
    if (input.name.length < 2) {
      throw new BadRequestException('El nombre de la vela debe tener al menos 2 caracteres.');
    }
    if (input.aroma.length < 2) {
      throw new BadRequestException('Describe el aroma principal de la vela.');
    }
    if (!VELA_CATEGORIES.includes(input.category)) {
      throw new BadRequestException('Selecciona una categoría válida.');
    }
    if (input.description.length < 20) {
      throw new BadRequestException('La descripción debe tener al menos 20 caracteres.');
    }
    if (input.notes.length === 0) {
      throw new BadRequestException('Agrega al menos una nota aromática.');
    }
    if (!Number.isFinite(input.price) || input.price <= 0 || input.price > 10000) {
      throw new BadRequestException('El precio debe ser mayor a 0 y menor a 10.000 Bs.');
    }
    if (!Number.isInteger(input.stock) || input.stock < 0) {
      throw new BadRequestException(
        'El stock debe ser un número entero igual o mayor a 0.',
      );
    }
    if (!Number.isInteger(input.minStock) || input.minStock < 0) {
      throw new BadRequestException(
        'El stock mínimo debe ser un entero igual o mayor a 0.',
      );
    }
    if (!Number.isInteger(input.weightGrams) || input.weightGrams < 20) {
      throw new BadRequestException('El peso debe ser un entero de al menos 20 g.');
    }
    if (!Number.isInteger(input.burnHours) || input.burnHours < 1) {
      throw new BadRequestException('Las horas de quemado deben ser un entero mayor a 0.');
    }
    if (!/^#[0-9a-fA-F]{6}$/.test(input.color)) {
      throw new BadRequestException('Elige un color válido para la ilustración.');
    }
    if (!['jar', 'single', 'trio'].includes(input.illustration)) {
      throw new BadRequestException('Selecciona una ilustración válida.');
    }
    if (input.featured && !input.active) {
      throw new BadRequestException(
        'Una vela inactiva no puede estar destacada: actívala primero o quita el destacado.',
      );
    }
  }
}
