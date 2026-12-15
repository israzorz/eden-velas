import type { UserRole } from '../entities';

/**
 * Espejo exacto de src/config/permissions.ts del frontend.
 * El backend es la autoridad final: el frontend solo oculta opciones.
 */
export type Permission =
  | 'admin.panel'
  | 'sales.register'
  | 'sales.viewOwn'
  | 'sales.viewAll'
  | 'sales.void'
  | 'velas.manage'
  | 'velas.view'
  | 'inventory.view'
  | 'inventory.manage'
  | 'reports.view'
  | 'reports.export'
  | 'sellers.manage'
  | 'accessLogs.view';

const SELLER_PERMISSIONS: readonly Permission[] = [
  'sales.register',
  'sales.viewOwn',
  'velas.view',
  'inventory.view',
];

const OWNER_PERMISSIONS: readonly Permission[] = [
  'admin.panel',
  'sales.register',
  'sales.viewOwn',
  'sales.viewAll',
  'sales.void',
  'velas.manage',
  'velas.view',
  'inventory.view',
  'inventory.manage',
  'reports.view',
  'reports.export',
  'sellers.manage',
  'accessLogs.view',
];

export const ROLE_PERMISSIONS: Record<UserRole, readonly Permission[]> = {
  seller: SELLER_PERMISSIONS,
  owner: OWNER_PERMISSIONS,
};

export function can(role: UserRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}

export function canAny(role: UserRole, permissions: readonly Permission[]): boolean {
  return permissions.some((permission) => can(role, permission));
}
