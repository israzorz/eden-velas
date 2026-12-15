import type { ConsultaPaginacion } from './comun'

/**
 * Eventos registrados en el control de acceso al sistema.
 * Solo la dueña puede consultarlos (/admin/accesos).
 */
export type TipoEventoAcceso =
  | 'login_exitoso'
  | 'login_fallido'
  | 'logout'
  | 'bloqueo'
  | 'recuperacion'
  | 'registro'

export const TIPOS_EVENTO_ACCESO: readonly TipoEventoAcceso[] = [
  'login_exitoso',
  'login_fallido',
  'logout',
  'bloqueo',
  'recuperacion',
  'registro',
]

export const ETIQUETAS_EVENTO_ACCESO: Record<TipoEventoAcceso, string> = {
  login_exitoso: 'Login exitoso',
  login_fallido: 'Login fallido',
  logout: 'Cierre de sesión',
  bloqueo: 'Bloqueo de cuenta',
  recuperacion: 'Recuperación de clave',
  registro: 'Registro de cuenta',
}

export interface RegistroAccesoDTO {
  id: string
  /** null cuando el usuario no existía (por ejemplo un login fallido). */
  userId: string | null
  username: string
  event: TipoEventoAcceso
  /** ISO 8601 UTC. */
  createdAt: string
  browser: string
  os: string
  /** IP registrada por el backend a partir de la petición. */
  ip: string
}

export interface ConsultaListaRegistrosAcceso extends ConsultaPaginacion {
  username?: string
  event?: TipoEventoAcceso
  /** ISO 8601 UTC. */
  from?: string
  /** ISO 8601 UTC. */
  to?: string
}
