import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { toAccessLogDto, type AccessLogDto } from '../../common/mappers';
import { parseIsoDate } from '../../common/utils/dates';
import { buildPage, resolvePagination, type Paginated } from '../../common/utils/pagination';
import { AccessLog } from '../../entities';
import type { ListAccessLogsQueryDto } from './dto/access-logs.dto';

@Injectable()
export class AccessLogsService {
  constructor(
    @InjectRepository(AccessLog) private readonly logs: Repository<AccessLog>,
  ) {}

  async list(query: ListAccessLogsQueryDto): Promise<Paginated<AccessLogDto>> {
    const builder = this.logs.createQueryBuilder('log');

    if (query.username) {
      builder.andWhere('LOWER(log.username) LIKE :username', {
        username: `%${query.username.trim().toLowerCase()}%`,
      });
    }
    if (query.event) {
      builder.andWhere('log.event = :event', { event: query.event });
    }
    const from = parseIsoDate(query.from, 'La fecha inicial');
    if (from) builder.andWhere('log.createdAt >= :from', { from });
    const to = parseIsoDate(query.to, 'La fecha final');
    if (to) builder.andWhere('log.createdAt <= :to', { to });

    const total = await builder.getCount();
    const meta = resolvePagination(total, query.page, query.pageSize, 20);
    const rows = await builder
      .orderBy('log.createdAt', 'DESC')
      .skip(meta.skip)
      .take(meta.pageSize)
      .getMany();

    return buildPage(rows.map(toAccessLogDto), total, meta);
  }
}
