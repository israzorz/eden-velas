import type { RolUsuario } from '../tipos'
import { puede } from './permisos'

export const NOMBRE_APLICACION = 'Edén'

export const RUTAS_PUBLICAS = {
  inicio: '/',
  catalogo: '/catalogo',
  contacto: '/contacto',
  acceso: '/acceso',
  registro: '/registro',
  recuperar: '/recuperar',
} as const

export const INICIO_VENDEDORA = '/vendedora/registrar-venta'
export const INICIO_ADMIN = '/admin'

/**
 * Mapa de rutas usadas por componentes de catálogo y páginas de acceso.
 * Las rutas base están en RUTAS_PUBLICAS; las de detalle/edición incluyen el
 * parámetro ":id" para reemplazar con `replace(':id', id)`.
 */
export const mapaRutas = {
  /** Detalle de una vela (catálogo público). */
  detalleVela: '/catalogo/:id',
  /** Edición de una vela (panel de dueña). */
  editarVela: '/admin/velas/:id',
  /** Registro de ventas. */
  registrarVenta: INICIO_VENDEDORA,
  /** Listado de velas (catálogo público). */
  catalogo: RUTAS_PUBLICAS.catalogo,
  /** Panel de gestión de velas. */
  velas: INICIO_ADMIN,
} as const

/** Destino inicial según los permisos del rol (src/configuracion/permisos.ts). */
export function inicioPorRol(rol: RolUsuario): string {
  return puede(rol, 'admin.panel') ? INICIO_ADMIN : INICIO_VENDEDORA
}
