import type { RolUsuario } from '../tipos'

/**
 * ÚNICO lugar donde se definen los permisos por rol.
 * Guards, menús y páginas deben consultar `puede(...)` en lugar de comparar
 * roles dispersos por el código.
 */
export type Permiso =
  /** Entrar al panel de administración (/admin). */
  | 'admin.panel'
  /** Registrar ventas desde /vendedora. */
  | 'sales.register'
  /** Ver las propias ventas. */
  | 'sales.viewOwn'
  /** Ver el historial completo de ventas. */
  | 'sales.viewAll'
  /** Anular ventas. */
  | 'sales.void'
  /** Crear, editar y eliminar velas. */
  | 'candles.manage'
  /** Consultar el catálogo interno. */
  | 'candles.view'
  /** Ver existencias (solo lectura). */
  | 'inventory.view'
  /** Registrar entradas, salidas y ajustes de stock. */
  | 'inventory.manage'
  /** Ver reportes y dashboard. */
  | 'reports.view'
  /** Gestionar vendedoras (aprobar, rechazar, desbloquear, CRUD). */
  | 'sellers.manage'
  /** Ver el registro de accesos al sistema. */
  | 'accessLogs.view'

const PERMISOS_VENDEDORA: readonly Permiso[] = [
  'sales.register',
  'sales.viewOwn',
  'candles.view',
  'inventory.view',
]

const PERMISOS_DUENA: readonly Permiso[] = [
  'admin.panel',
  'sales.register',
  'sales.viewOwn',
  'sales.viewAll',
  'sales.void',
  'candles.manage',
  'candles.view',
  'inventory.view',
  'inventory.manage',
  'reports.view',
  'sellers.manage',
  'accessLogs.view',
]

export const PERMISOS_ROL: Record<RolUsuario, readonly Permiso[]> = {
  seller: PERMISOS_VENDEDORA,
  owner: PERMISOS_DUENA,
}

export function puede(rol: RolUsuario, permiso: Permiso): boolean {
  return PERMISOS_ROL[rol].includes(permiso)
}

export function puedeCualquiera(rol: RolUsuario, permisos: readonly Permiso[]): boolean {
  return permisos.some((permiso) => puede(rol, permiso))
}
