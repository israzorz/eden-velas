import { Injectable, Logger, NotFoundException, type OnApplicationBootstrap } from '@nestjs/common';
import { hash } from 'bcryptjs';
import { DataSource, type EntityManager, type ObjectLiteral } from 'typeorm';
import { env } from '../config/env';
import {
  AccessLog,
  Vela,
  PasswordRecoveryCode,
  Sale,
  SaleItem,
  StockMovement,
  User,
} from '../entities';
import {
  buildSeedData,
  DEMO_PASSWORD,
  seedUuid,
  type SeedData,
  type SeedUser,
} from './seed-data';

const BCRYPT_ROUNDS = 10;
const INSERT_CHUNK = 100;

/**
 * Seeder idempotente:
 *  - Base vacía -> datos demo completos (cuentas, velas, ventas y movimientos).
 *  - Base con datos -> solo garantiza que existan las cuentas base.
 */
@Injectable()
export class SeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger(SeedService.name);

  constructor(private readonly dataSource: DataSource) {}

  async onApplicationBootstrap(): Promise<void> {
    try {
      const result = await this.run();
      if (result.seeded) {
        this.logger.log('Datos demo insertados correctamente.');
      }
    } catch (error) {
      this.logger.error(
        `No se pudieron preparar los datos iniciales: ${
          error instanceof Error ? error.message : String(error)
        }`,
        error instanceof Error ? error.stack : undefined,
      );
      throw error;
    }
  }

  /** Ejecuta el seeding idempotente. */
  async run(): Promise<{ seeded: boolean }> {
    const userCount = await this.dataSource.getRepository(User).count();
    if (userCount === 0) {
      await this.seedAll();
      return { seeded: true };
    }

    await this.ensureCoreAccounts();

    const velaCount = await this.dataSource.getRepository(Vela).count();
    if (velaCount === 0) {
      await this.seedCatalogOnly();
    }

    return { seeded: false };
  }

  /** Borra todo y vuelve a sembrar. Solo se expone en NODE_ENV=demo. */
  async reset(): Promise<void> {
    if (!env.isDemo) {
      throw new NotFoundException(
        'La restauración de datos solo está disponible en modo demostración.',
      );
    }

    await this.dataSource.transaction(async (manager) => {
      await manager.createQueryBuilder().delete().from(PasswordRecoveryCode).execute();
      await manager.createQueryBuilder().delete().from(AccessLog).execute();
      await manager.createQueryBuilder().delete().from(SaleItem).execute();
      await manager.createQueryBuilder().delete().from(StockMovement).execute();
      await manager.createQueryBuilder().delete().from(Sale).execute();
      await manager.createQueryBuilder().delete().from(Vela).execute();
      await manager.createQueryBuilder().delete().from(User).execute();
      await this.seedAll(manager);
    });

    this.logger.log('Datos demo restaurados.');
  }

  private async seedAll(manager?: EntityManager): Promise<void> {
    const seed = buildSeedData();
    const passwordHash = await hash(DEMO_PASSWORD, BCRYPT_ROUNDS);
    await this.insertSeed(seed, passwordHash, manager ?? this.dataSource.manager);
  }

  private async seedCatalogOnly(): Promise<void> {
    const seed = buildSeedData();
    const manager = this.dataSource.manager;
    const velaRows = seed.velas.map((vela) => ({
      id: seedUuid(`vela:${vela.key}`),
      name: vela.name,
      aroma: vela.aroma,
      category: vela.category,
      description: vela.description,
      notes: vela.notes,
      price: vela.price,
      stock: vela.stock,
      minStock: vela.minStock,
      weightGrams: vela.weightGrams,
      burnHours: vela.burnHours,
      color: vela.color,
      illustration: vela.illustration,
      imageUrl: null,
      featured: vela.featured,
      active: vela.active,
      deletedAt: null,
      createdAt: vela.createdAt,
      updatedAt: vela.updatedAt,
    }));
    await this.insertChunked(manager, Vela, velaRows);
    this.logger.log('Catálogo de velas insertado (la base ya tenía usuarios).');
  }

  private async ensureCoreAccounts(): Promise<void> {
    const repo = this.dataSource.getRepository(User);
    const core = buildSeedData().users.filter((user) =>
      ['genesis', 'mireya', 'rosa'].includes(user.username),
    );
    const missing: SeedUser[] = [];
    for (const account of core) {
      const exists = await repo.findOne({ where: { username: account.username } });
      if (!exists) missing.push(account);
    }
    if (missing.length === 0) return;

    const passwordHash = await hash(DEMO_PASSWORD, BCRYPT_ROUNDS);
    const rows = missing.map((account) => ({
      id: seedUuid(`user:${account.key}`),
      username: account.username,
      fullName: account.fullName,
      email: account.email,
      passwordHash,
      role: account.role,
      active: account.active,
      status: account.status,
      failedAttempts: 0,
      lockedUntil: null,
      deletedAt: null,
      createdAt: account.createdAt,
      updatedAt: account.updatedAt,
    }));
    await this.insertChunked(this.dataSource.manager, User, rows);
    this.logger.log(`Cuentas base creadas: ${missing.map((item) => item.username).join(', ')}.`);
  }

  private async insertSeed(
    seed: SeedData,
    passwordHash: string,
    manager: EntityManager,
  ): Promise<void> {
    const userId = new Map(seed.users.map((user) => [user.key, seedUuid(`user:${user.key}`)]));
    const velaId = new Map(
      seed.velas.map((vela) => [vela.key, seedUuid(`vela:${vela.key}`)]),
    );
    const saleId = new Map(seed.sales.map((sale) => [sale.key, seedUuid(`sale:${sale.key}`)]));

    const userRows = seed.users.map((user) => ({
      id: userId.get(user.key) as string,
      username: user.username,
      fullName: user.fullName,
      email: user.email,
      passwordHash,
      role: user.role,
      active: user.active,
      status: user.status,
      failedAttempts: 0,
      lockedUntil: null,
      deletedAt: null,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    }));
    await this.insertChunked(manager, User, userRows);

    const velaRows = seed.velas.map((vela) => ({
      id: velaId.get(vela.key) as string,
      name: vela.name,
      aroma: vela.aroma,
      category: vela.category,
      description: vela.description,
      notes: vela.notes,
      price: vela.price,
      stock: vela.stock,
      minStock: vela.minStock,
      weightGrams: vela.weightGrams,
      burnHours: vela.burnHours,
      color: vela.color,
      illustration: vela.illustration,
      imageUrl: null,
      featured: vela.featured,
      active: vela.active,
      deletedAt: null,
      createdAt: vela.createdAt,
      updatedAt: vela.updatedAt,
    }));
    await this.insertChunked(manager, Vela, velaRows);

    const saleRows = seed.sales.map((sale) => ({
      id: saleId.get(sale.key) as string,
      code: sale.code,
      sellerId: userId.get(sale.sellerKey) ?? null,
      sellerName: sale.sellerName,
      total: sale.total,
      paymentMethod: sale.paymentMethod,
      note: sale.note.slice(0, 255),
      status: sale.status,
      voidedAt: sale.voidedAt,
      voidedBy: sale.voidedByKey ? (userId.get(sale.voidedByKey) ?? null) : null,
      voidedByName: sale.voidedByName,
      createdAt: sale.createdAt,
    }));
    await this.insertChunked(manager, Sale, saleRows);

    const saleItemRows = seed.sales.flatMap((sale) =>
      sale.items.map((item) => ({
        id: seedUuid(`sale-item:${item.key}`),
        saleId: saleId.get(sale.key) as string,
        velaId: velaId.get(item.velaKey) as string,
        nombreVela: item.nombreVela,
        category: item.category,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        subtotal: item.subtotal,
      })),
    );
    await this.insertChunked(manager, SaleItem, saleItemRows);

    const movementRows = seed.movements.map((movement) => ({
      id: seedUuid(`movement:${movement.key}`),
      velaId: velaId.get(movement.velaKey) as string,
      userId: movement.userKey ? (userId.get(movement.userKey) ?? null) : null,
      type: movement.type,
      quantity: movement.quantity,
      delta: movement.delta,
      previousStock: movement.previousStock,
      newStock: movement.newStock,
      reason: movement.reason.slice(0, 120),
      note: movement.note ? movement.note.slice(0, 255) : null,
      createdAt: movement.createdAt,
    }));
    await this.insertChunked(manager, StockMovement, movementRows);
  }

  private async insertChunked<T extends ObjectLiteral>(
    manager: EntityManager,
    entity: new () => T,
    rows: Array<Record<string, unknown>>,
  ): Promise<void> {
    for (let index = 0; index < rows.length; index += INSERT_CHUNK) {
      const chunk = rows.slice(index, index + INSERT_CHUNK);
      if (chunk.length === 0) continue;
      await manager
        .createQueryBuilder()
        .insert()
        .into(entity)
        .values(chunk as never)
        .execute();
    }
  }
}
