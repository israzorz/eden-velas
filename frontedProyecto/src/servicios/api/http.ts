import { ErrorServicio } from '../contratos'

const URL_API = (import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api').replace(/\/+$/, '')
const CLAVE_TOKEN = 'eden.api.token'

export type ValorConsulta = string | number | boolean | undefined | null

export interface OpcionesSolicitud {
  metodo?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE'
  cuerpo?: unknown
  consulta?: Record<string, ValorConsulta>
  conToken?: boolean
  /** Devuelve la respuesta como Blob (descargas: PDF, imágenes, etc.). */
  respuestaBlob?: boolean
}

export function obtenerUrlBaseApi(): string {
  return URL_API
}

export function obtenerTokenApi(): string | null {
  try {
    return window.localStorage.getItem(CLAVE_TOKEN)
  } catch {
    return null
  }
}

export function guardarTokenApi(token: string | null): void {
  try {
    if (token) window.localStorage.setItem(CLAVE_TOKEN, token)
    else window.localStorage.removeItem(CLAVE_TOKEN)
  } catch {
    // Sin localStorage el token vive solo en memoria durante la sesión de la pestaña.
  }
}

function construirUrl(ruta: string, consulta?: Record<string, ValorConsulta>): string {
  const url = new URL(`${URL_API}${ruta.startsWith('/') ? ruta : `/${ruta}`}`)
  if (consulta) {
    Object.entries(consulta).forEach(([clave, valor]) => {
      if (valor !== undefined && valor !== null && valor !== '') {
        url.searchParams.set(clave, String(valor))
      }
    })
  }
  return url.toString()
}

function codigoErrorPorEstado(estado: number): 'UNAUTHORIZED' | 'FORBIDDEN' | 'NOT_FOUND' | 'VALIDATION' | 'CONFLICT' | 'UNKNOWN' {
  if (estado === 401) return 'UNAUTHORIZED'
  if (estado === 403) return 'FORBIDDEN'
  if (estado === 404) return 'NOT_FOUND'
  if (estado === 400 || estado === 422) return 'VALIDATION'
  if (estado === 409) return 'CONFLICT'
  return 'UNKNOWN'
}

function extraerMensaje(carga: unknown, mensajeAlternativo: string): string {
  if (carga && typeof carga === 'object') {
    const registro = carga as Record<string, unknown>
    const mensaje = registro.message
    if (typeof mensaje === 'string') return mensaje
    if (Array.isArray(mensaje) && mensaje.every((elemento) => typeof elemento === 'string')) {
      return mensaje.join(' ')
    }
    if (typeof registro.error === 'string') return registro.error
  }
  return mensajeAlternativo
}

/** El backend incluye lockedUntil cuando la cuenta está bloqueada por intentos fallidos. */
function extraerBloqueoHasta(carga: unknown): string | undefined {
  if (carga && typeof carga === 'object') {
    const valor = (carga as Record<string, unknown>).lockedUntil
    if (typeof valor === 'string' && valor.trim() !== '') return valor
  }
  return undefined
}

/**
 * Cliente HTTP único del frontend.
 * Adjunta el JWT (Authorization: Bearer) y normaliza los errores del backend NestJS.
 * Si se pasa `respuestaBlob: true`, retorna el cuerpo como Blob en lugar de JSON.
 */
export async function solicitudApi<T>(ruta: string, opciones: OpcionesSolicitud = {}): Promise<T> {
  const encabezados = new Headers({ Accept: 'application/json' })
  if (opciones.cuerpo !== undefined) encabezados.set('Content-Type', 'application/json')

  if (opciones.conToken !== false) {
    const token = obtenerTokenApi()
    if (token) encabezados.set('Authorization', `Bearer ${token}`)
  }

  let respuesta: Response
  try {
    respuesta = await fetch(construirUrl(ruta, opciones.consulta), {
      method: opciones.metodo ?? 'GET',
      headers: encabezados,
      body: opciones.cuerpo === undefined ? undefined : JSON.stringify(opciones.cuerpo),
    })
  } catch {
    throw new ErrorServicio(
      'No pudimos conectar con el servidor. Revisa tu conexión e intenta nuevamente.',
      'NETWORK',
    )
  }

  if (respuesta.status === 204) return undefined as T

  // Modo blob para descargas de archivos (PDF, imágenes, etc.)
  if (opciones.respuestaBlob) {
    if (!respuesta.ok) {
      const texto = await respuesta.text()
      const codigo = codigoErrorPorEstado(respuesta.status)
      throw new ErrorServicio(texto, codigo)
    }
    return respuesta.blob() as unknown as T
  }

  const texto = await respuesta.text()
  let carga: unknown = null
  if (texto) {
    try {
      carga = JSON.parse(texto) as unknown
    } catch {
      carga = null
    }
  }

  if (!respuesta.ok) {
    const codigo = codigoErrorPorEstado(respuesta.status)
    const mensajeAlternativo =
      codigo === 'UNAUTHORIZED'
        ? 'Tu sesión expiró. Vuelve a iniciar sesión.'
        : 'No pudimos completar la solicitud.'
    throw new ErrorServicio(extraerMensaje(carga, mensajeAlternativo), codigo, extraerBloqueoHasta(carga))
  }

  return carga as T
}
