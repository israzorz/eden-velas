import { NEGOCIO } from '../configuracion/negocio'
import { claveFechaAFecha } from './fechas'

const formateadorMoneda = new Intl.NumberFormat('es-BO', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const formateadorNumero = new Intl.NumberFormat('es-BO')

const formateadorFechaLarga = new Intl.DateTimeFormat('es-BO', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: NEGOCIO.zonaHoraria,
})

const formateadorFechaCorta = new Intl.DateTimeFormat('es-BO', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: NEGOCIO.zonaHoraria,
})

const formateadorDiaMes = new Intl.DateTimeFormat('es-BO', {
  day: 'numeric',
  month: 'short',
  timeZone: NEGOCIO.zonaHoraria,
})

const formateadorHora = new Intl.DateTimeFormat('es-BO', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: NEGOCIO.zonaHoraria,
})

const formateadorFechaHora = new Intl.DateTimeFormat('es-BO', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: NEGOCIO.zonaHoraria,
})

const formateadorMes = new Intl.DateTimeFormat('es-BO', {
  month: 'long',
  year: 'numeric',
  timeZone: NEGOCIO.zonaHoraria,
})

export function formatearMoneda(valor: number): string {
  return `Bs ${formateadorMoneda.format(valor)}`
}

export function formatearNumero(valor: number): string {
  return formateadorNumero.format(valor)
}

export function formatearDecimal(valor: number, decimales = 1): string {
  return new Intl.NumberFormat('es-BO', {
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales,
  }).format(valor)
}

export function formatearCambioPorcentual(valor: number | null): string {
  if (valor === null) return '—'
  const signo = valor > 0 ? '+' : ''
  return `${signo}${formatearDecimal(valor, 1)} %`
}

export function formatearDineroEje(valor: number): string {
  if (valor >= 1000) return `${formatearDecimal(valor / 1000, 1)}k`
  return String(Math.round(valor))
}

export function formatearFechaLarga(fechaISO: string): string {
  return formateadorFechaLarga.format(new Date(fechaISO))
}

export function formatearFechaCorta(fechaISO: string): string {
  return formateadorFechaCorta.format(new Date(fechaISO))
}

export function formatearFechaHora(fechaISO: string): string {
  return formateadorFechaHora.format(new Date(fechaISO))
}

export function formatearHora(fechaISO: string): string {
  return formateadorHora.format(new Date(fechaISO))
}

export function formatearMes(fechaISO: string): string {
  return formateadorMes.format(new Date(fechaISO))
}

export function formatearClaveFechaLarga(clave: string): string {
  const fecha = claveFechaAFecha(clave)
  if (Number.isNaN(fecha.getTime())) return clave
  return formateadorFechaLarga.format(fecha)
}

export function formatearClaveFechaCorta(clave: string): string {
  const fecha = claveFechaAFecha(clave)
  if (Number.isNaN(fecha.getTime())) return clave
  return formateadorDiaMes.format(fecha)
}

export function formatearEtiquetaHora(hora: number): string {
  return `${String(hora).padStart(2, '0')}:00`
}
