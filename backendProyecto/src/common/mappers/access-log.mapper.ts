import type { AccessEventType, AccessLog } from '../../entities';
import { toIso } from '../utils/dates';

export interface AccessLogDto {
  id: string;
  userId: string | null;
  username: string;
  event: AccessEventType;
  createdAt: string;
  browser: string;
  os: string;
  ip: string;
}

export function toAccessLogDto(log: AccessLog): AccessLogDto {
  return {
    id: log.id,
    userId: log.userId,
    username: log.username,
    event: log.event,
    createdAt: toIso(log.createdAt) as string,
    browser: log.browser,
    os: log.os,
    ip: log.ip,
  };
}
