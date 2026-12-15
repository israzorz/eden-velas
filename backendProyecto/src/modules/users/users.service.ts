import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { hash } from 'bcryptjs';
import { randomUUID } from 'crypto';
import { IsNull, Repository } from 'typeorm';
import { toUserDto, type UserDto } from '../../common/mappers';
import { buildPage, resolvePagination, type Paginated } from '../../common/utils/pagination';
import { newId } from '../../common/utils/id';
import { User, type UserAccountStatus } from '../../entities';
import type {
  CreateUserDto,
  ListUsersQueryDto,
  SetAccountStatusDto,
  SetActiveDto,
  UpdateUserDto,
} from './dto/users.dto';

const BCRYPT_ROUNDS = 10;

@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private readonly users: Repository<User>) {}

  async list(query: ListUsersQueryDto): Promise<Paginated<UserDto>> {
    const builder = this.users
      .createQueryBuilder('user')
      .where('user.deletedAt IS NULL')
      .andWhere('user.role = :role', { role: query.role ?? 'seller' });

    const search = query.search?.trim().toLowerCase();
    if (search) {
      builder.andWhere(
        '(LOWER(user.fullName) LIKE :search OR LOWER(user.username) LIKE :search)',
        { search: `%${search}%` },
      );
    }
    if (query.active !== undefined) {
      builder.andWhere('user.active = :active', { active: query.active ? 1 : 0 });
    }
    if (query.status !== undefined) {
      builder.andWhere('user.status = :status', { status: query.status });
    }

    const total = await builder.getCount();
    const meta = resolvePagination(total, query.page, query.pageSize, 20);
    const rows = await builder
      .orderBy(
        "CASE user.status WHEN 'pending' THEN 0 WHEN 'approved' THEN 1 ELSE 2 END",
        'ASC',
      )
      .addOrderBy('user.active', 'DESC')
      .addOrderBy('user.fullName', 'ASC')
      .skip(meta.skip)
      .take(meta.pageSize)
      .getMany();

    return buildPage(rows.map(toUserDto), total, meta);
  }

  async getById(id: string): Promise<UserDto> {
    return toUserDto(await this.findSeller(id));
  }

  async create(input: CreateUserDto): Promise<UserDto> {
    const username = input.username.trim().toLowerCase();
    const email = input.email.trim().toLowerCase();
    await this.ensureUsernameAvailable(username);
    await this.ensureEmailAvailable(email);

    const now = new Date();
    const status = input.status ?? 'approved';
    const seller = this.users.create({
      id: newId(),
      username,
      fullName: input.fullName.trim(),
      email,
      passwordHash: await hash(input.password, BCRYPT_ROUNDS),
      role: 'seller',
      active: status === 'rejected' ? false : (input.active ?? true),
      status,
      failedAttempts: 0,
      lockedUntil: null,
      deletedAt: null,
      createdAt: now,
      updatedAt: now,
    });
    return toUserDto(await this.users.save(seller));
  }

  async update(id: string, input: UpdateUserDto): Promise<UserDto> {
    const seller = await this.findSeller(id);
    const username = input.username ? input.username.trim().toLowerCase() : seller.username;
    const email = input.email ? input.email.trim().toLowerCase() : seller.email;

    if (username !== seller.username) await this.ensureUsernameAvailable(username, id);
    if (email !== seller.email) await this.ensureEmailAvailable(email, id);

    if (input.username !== undefined) seller.username = username;
    if (input.fullName !== undefined) seller.fullName = input.fullName.trim();
    if (input.email !== undefined) seller.email = email;
    if (input.password) seller.passwordHash = await hash(input.password, BCRYPT_ROUNDS);
    if (input.active !== undefined) seller.active = input.active;
    if (input.status !== undefined) {
      seller.status = input.status;
      if (input.status === 'rejected') seller.active = false;
    }
    seller.updatedAt = new Date();
    return toUserDto(await this.users.save(seller));
  }

  async setActive(id: string, input: SetActiveDto): Promise<UserDto> {
    const seller = await this.findSeller(id);
    seller.active = input.active;
    seller.updatedAt = new Date();
    return toUserDto(await this.users.save(seller));
  }

  async setStatus(id: string, input: SetAccountStatusDto): Promise<UserDto> {
    const seller = await this.findSeller(id);
    seller.status = input.status;
    if (input.status === 'rejected') seller.active = false;
    seller.updatedAt = new Date();
    return toUserDto(await this.users.save(seller));
  }

  async unlock(id: string): Promise<UserDto> {
    const seller = await this.findSeller(id);
    seller.failedAttempts = 0;
    seller.lockedUntil = null;
    seller.updatedAt = new Date();
    return toUserDto(await this.users.save(seller));
  }

  /** Eliminación lógica: libera username y email para futuros registros. */
  async remove(id: string): Promise<void> {
    const seller = await this.findSeller(id);
    const suffix = randomUUID().slice(0, 8);
    seller.username = `del_${suffix}_${seller.username}`.slice(0, 50);
    seller.email = `del_${suffix}_${seller.email}`.slice(0, 150);
    seller.active = false;
    seller.deletedAt = new Date();
    seller.updatedAt = new Date();
    await this.users.save(seller);
  }

  private async findSeller(id: string): Promise<User> {
    const seller = await this.users.findOne({
      where: { id, role: 'seller', deletedAt: IsNull() },
    });
    if (!seller) throw new NotFoundException('No encontramos esa vendedora.');
    return seller;
  }

  private async ensureUsernameAvailable(username: string, exceptId?: string): Promise<void> {
    const builder = this.users
      .createQueryBuilder('user')
      .where('user.username = :username', { username });
    if (exceptId) builder.andWhere('user.id <> :exceptId', { exceptId });
    if (await builder.getExists()) {
      throw new ConflictException('Ese nombre de usuario ya está en uso. Elige otro.');
    }
  }

  private async ensureEmailAvailable(email: string, exceptId?: string): Promise<void> {
    const builder = this.users
      .createQueryBuilder('user')
      .where('LOWER(user.email) = :email', { email });
    if (exceptId) builder.andWhere('user.id <> :exceptId', { exceptId });
    if (await builder.getExists()) {
      throw new ConflictException('Ese correo ya está registrado en otra cuenta.');
    }
  }
}

export type { UserAccountStatus };
