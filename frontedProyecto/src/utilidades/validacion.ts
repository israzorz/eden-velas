import { esContrasenaFuerte } from './contrasena'

export function esBlanco(valor: string): boolean {
  return valor.trim().length === 0
}

export function noEstaVacio(valor: string, longitudMinima = 1): boolean {
  return valor.trim().length >= longitudMinima
}

export function esUsuarioValido(valor: string): boolean {
  return /^[a-z0-9._-]{3,24}$/.test(valor.trim())
}

/** Política de contraseña fuerte: ver src/utilidades/contrasena.ts y src/configuracion/seguridad.ts. */
export function esContrasenaValida(valor: string): boolean {
  return esContrasenaFuerte(valor)
}

export function esCorreoValido(valor: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor.trim())
}

export function aNumero(valor: string): number {
  if (valor.trim() === '') return Number.NaN
  return Number(valor.replace(',', '.'))
}

export function aEntero(valor: string): number {
  const procesado = aNumero(valor)
  return Number.isInteger(procesado) ? procesado : Number.NaN
}

export function esNumeroPositivo(valor: number): boolean {
  return Number.isFinite(valor) && valor > 0
}

export function esEnteroNoNegativo(valor: number): boolean {
  return Number.isInteger(valor) && valor >= 0
}

export function normalizarUsuario(valor: string): string {
  return valor.trim().toLowerCase()
}
