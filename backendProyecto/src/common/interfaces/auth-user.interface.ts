import type { UserAccountStatus, UserRole } from '../../entities';

/** Usuario autenticado que se adjunta a cada petición protegida. */
export interface AuthUser {
  id: string;
  username: string;
  fullName: string;
  email: string;
  role: UserRole;
  status: UserAccountStatus;
  active: boolean;
}
