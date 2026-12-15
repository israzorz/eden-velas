import type { ConsultaPaginacion } from './comun'

export type RolUsuario = 'owner' | 'seller'

/**
 * Estado de la cuenta:
 *  - pending:  registrada por la vendedora, esperando aprobación de la dueña.
 *  - approved: puede iniciar sesión.
 *  - rejected: rechazada por la dueña, no puede iniciar sesión.
 */
export type EstadoCuentaUsuario = 'pending' | 'approved' | 'rejected'

export interface UsuarioDTO {
  id: string
  username: string
  fullName: string
  email: string
  role: RolUsuario
  active: boolean
  status: EstadoCuentaUsuario
  /** ISO 8601 UTC hasta la cual la cuenta está bloqueada por intentos fallidos. */
  lockedUntil: string | null
  failedAttempts: number
  createdAt: string
  updatedAt: string
}

export interface SesionAutenticacionDTO {
  token: string
  user: UsuarioDTO
}

export interface EntradaInicioSesion {
  username: string
  password: string
  /** Id del CAPTCHA visual generado por el backend. */
  captchaId: string
  /** Texto que el usuario escribió al reconocer las letras de la imagen. */
  captchaAnswer: string
}

export interface EntradaRegistro {
  username: string
  fullName: string
  email: string
  password: string
}

/** Resultado de la solicitud de recuperación (paso 1). */
export interface SolicitudRecuperacionContrasenaDTO {
  identifier: string
  /** Mensaje informativo devuelto por el servicio. */
  message: string
}

export interface EntradaRecuperacionContrasena {
  identifier: string
  code: string
  newPassword: string
}



export interface ConsultaListaVendedoras extends ConsultaPaginacion {
  search?: string
  active?: boolean
  status?: EstadoCuentaUsuario
}

export interface EntradaCrearVendedora {
  username: string
  fullName: string
  email: string
  password: string
  active?: boolean
  status?: EstadoCuentaUsuario
}

export interface EntradaActualizarVendedora {
  username?: string
  fullName?: string
  email?: string
  password?: string
  active?: boolean
  status?: EstadoCuentaUsuario
}
