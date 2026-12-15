import { LONGITUD_MINIMA_CONTRASENA } from '../configuracion/seguridad'

export interface ReglaContrasena {
  id: 'length' | 'upper' | 'lower' | 'number' | 'symbol'
  etiqueta: string
  cumplida: boolean
}

const PATRON_SIMBOLO = /[^\p{L}\p{N}\s]/u

/**
 * Reglas de fortaleza de la contraseña, reutilizadas en registro,
 * recuperación y edición de vendedoras.
 */
export function evaluarContrasena(contrasena: string): ReglaContrasena[] {
  return [
    {
      id: 'length',
      etiqueta: `Mínimo ${LONGITUD_MINIMA_CONTRASENA} caracteres`,
      cumplida: contrasena.length >= LONGITUD_MINIMA_CONTRASENA,
    },
    { id: 'upper', etiqueta: 'Una mayúscula', cumplida: /[A-ZÁÉÍÓÚÑ]/.test(contrasena) },
    { id: 'lower', etiqueta: 'Una minúscula', cumplida: /[a-záéíóúñ]/.test(contrasena) },
    { id: 'number', etiqueta: 'Un número', cumplida: /\d/.test(contrasena) },
    { id: 'symbol', etiqueta: 'Un símbolo', cumplida: PATRON_SIMBOLO.test(contrasena) },
  ]
}

export function esContrasenaFuerte(contrasena: string): boolean {
  return evaluarContrasena(contrasena).every((regla) => regla.cumplida)
}

/** Nivel de fortaleza de 0 a 4 para la barra visual. */
export function puntajeContrasena(contrasena: string): number {
  const cumple = evaluarContrasena(contrasena).filter((regla) => regla.cumplida).length
  if (contrasena === '') return 0
  if (cumple <= 2) return 1
  if (cumple === 3) return 2
  if (cumple === 4) return 3
  return 4
}

export const ETIQUETAS_FORTALEZA_CONTRASENA = ['Sin clave', 'Débil', 'Aceptable', 'Buena', 'Fuerte']
