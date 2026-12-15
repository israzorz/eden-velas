import { SetMetadata } from '@nestjs/common';
import type { UserRole } from '../../entities';

export const ROLES_KEY = 'roles';

/** Restringe una ruta a uno o varios roles. */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
