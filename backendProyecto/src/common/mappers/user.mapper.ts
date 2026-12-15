import type { User, UserAccountStatus, UserRole } from '../../entities';
import { toIso } from '../utils/dates';

export interface UserDto {
  id: string;
  username: string;
  fullName: string;
  email: string;
  role: UserRole;
  active: boolean;
  status: UserAccountStatus;
  lockedUntil: string | null;
  failedAttempts: number;
  createdAt: string;
  updatedAt: string;
}

/** Proyección pública de un usuario: nunca expone el hash de la contraseña. */
export function toUserDto(user: User): UserDto {
  return {
    id: user.id,
    username: user.username,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    active: Boolean(user.active),
    status: user.status,
    lockedUntil: toIso(user.lockedUntil),
    failedAttempts: user.failedAttempts ?? 0,
    createdAt: toIso(user.createdAt) as string,
    updatedAt: toIso(user.updatedAt) as string,
  };
}
