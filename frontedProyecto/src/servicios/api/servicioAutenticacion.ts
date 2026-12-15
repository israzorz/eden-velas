import type {
  SesionAutenticacionDTO,
  EntradaInicioSesion,
  EntradaRecuperacionContrasena,
  SolicitudRecuperacionContrasenaDTO,
  EntradaRegistro,
  UsuarioDTO,
} from '../../tipos'
import { esErrorServicio, type ServicioAutenticacion } from '../contratos'
import { solicitudApi, obtenerTokenApi, guardarTokenApi } from './http'

export class ServicioApiAutenticacion implements ServicioAutenticacion {
  async iniciarSesion(entrada: EntradaInicioSesion): Promise<SesionAutenticacionDTO> {
    const sesion = await solicitudApi<SesionAutenticacionDTO>('/auth/login', {
      metodo: 'POST',
      cuerpo: entrada,
      conToken: false,
    })
    guardarTokenApi(sesion.token)
    return sesion
  }

  async registrar(entrada: EntradaRegistro): Promise<void> {
    await solicitudApi<void>('/auth/register', {
      metodo: 'POST',
      cuerpo: entrada,
      conToken: false,
    })
  }

  async cerrarSesion(): Promise<void> {
    try {
      await solicitudApi<void>('/auth/logout', { metodo: 'POST' })
    } finally {
      guardarTokenApi(null)
    }
  }

  async obtenerSesion(): Promise<UsuarioDTO | null> {
    if (!obtenerTokenApi()) return null
    try {
      return await solicitudApi<UsuarioDTO>('/auth/me')
    } catch (error) {
      if (esErrorServicio(error) && error.code === 'UNAUTHORIZED') {
        guardarTokenApi(null)
        return null
      }
      throw error
    }
  }

  async solicitarRecuperacionContrasena(
    identificador: string,
    correo: string,
  ): Promise<SolicitudRecuperacionContrasenaDTO> {
    return solicitudApi<SolicitudRecuperacionContrasenaDTO>('/auth/recovery/request', {
      metodo: 'POST',
      cuerpo: { identifier: identificador, email: correo },
      conToken: false,
    })
  }

  async completarRecuperacionContrasena(entrada: EntradaRecuperacionContrasena): Promise<void> {
    await solicitudApi<void>('/auth/recovery/confirm', {
      metodo: 'POST',
      cuerpo: entrada,
      conToken: false,
    })
  }

  async enviarContrasenaPorCorreo(identifier: string): Promise<{ message: string }> {
    return solicitudApi<{ message: string }>('/auth/recovery/email-password', {
      metodo: 'POST',
      cuerpo: { identifier },
      conToken: false,
    })
  }

  async obtenerCaptcha(): Promise<{ id: string; imagen: string }> {
    return solicitudApi<{ id: string; imagen: string }>('/captcha', {
      conToken: false,
    })
  }

  async verificarCaptcha(datos: { captchaId: string; respuesta: string }): Promise<{ valido: boolean; mensaje: string }> {
    return solicitudApi<{ valido: boolean; mensaje: string }>('/captcha/verify', {
      metodo: 'POST',
      cuerpo: datos,
      conToken: false,
    })
  }
}