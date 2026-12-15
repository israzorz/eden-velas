export const ZONA_HORARIA_LA_PAZ = 'America/La_Paz'
/** La Paz no aplica horario de verano: UTC-04:00 todo el año. */
export const DESFASE_LA_PAZ_MS = -4 * 60 * 60 * 1000
const MS_DIA = 24 * 60 * 60 * 1000

export interface PartesFecha {
  anio: number
  mes: number
  dia: number
  hora: number
  minuto: number
  segundo: number
}

export function obtenerPartesLaPaz(fecha: Date): PartesFecha {
  const desplazado = new Date(fecha.getTime() + DESFASE_LA_PAZ_MS)
  return {
    anio: desplazado.getUTCFullYear(),
    mes: desplazado.getUTCMonth(),
    dia: desplazado.getUTCDate(),
    hora: desplazado.getUTCHours(),
    minuto: desplazado.getUTCMinutes(),
    segundo: desplazado.getUTCSeconds(),
  }
}

export function desdePartesLaPaz(
  anio: number,
  indiceMes: number,
  dia: number,
  hora = 0,
  minuto = 0,
  segundo = 0,
  milisegundo = 0,
): Date {
  return new Date(
    Date.UTC(anio, indiceMes, dia, hora, minuto, segundo, milisegundo) - DESFASE_LA_PAZ_MS,
  )
}

export function claveFechaLaPaz(fecha: Date): string {
  const { anio, mes, dia } = obtenerPartesLaPaz(fecha)
  return `${anio}-${String(mes + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`
}

export function claveFechaHoy(): string {
  return claveFechaLaPaz(new Date())
}

export interface RangoFechas {
  inicio: Date
  fin: Date
  claveFecha: string
}

export function rangoDiaLaPaz(fecha: Date = new Date()): RangoFechas {
  const { anio, mes, dia } = obtenerPartesLaPaz(fecha)
  const inicio = desdePartesLaPaz(anio, mes, dia, 0, 0, 0, 0)
  const fin = new Date(inicio.getTime() + MS_DIA - 1)
  return { inicio, fin, claveFecha: claveFechaLaPaz(fecha) }
}

export function rangoMesLaPaz(fecha: Date = new Date()): RangoFechas {
  const { anio, mes } = obtenerPartesLaPaz(fecha)
  const inicio = desdePartesLaPaz(anio, mes, 1, 0, 0, 0, 0)
  const mesSiguiente = desdePartesLaPaz(anio, mes + 1, 1, 0, 0, 0, 0)
  const fin = new Date(mesSiguiente.getTime() - 1)
  return { inicio, fin, claveFecha: `${anio}-${String(mes + 1).padStart(2, '0')}` }
}

export function analizarClaveFecha(clave: string): { anio: number; indiceMes: number; dia: number } | null {
  const coincidencia = /^(\d{4})-(\d{2})-(\d{2})$/.exec(clave)
  if (!coincidencia) return null
  const anio = Number(coincidencia[1])
  const indiceMes = Number(coincidencia[2]) - 1
  const dia = Number(coincidencia[3])
  if (indiceMes < 0 || indiceMes > 11 || dia < 1 || dia > 31) return null
  const verificacion = desdePartesLaPaz(anio, indiceMes, dia, 12)
  const partes = obtenerPartesLaPaz(verificacion)
  if (partes.anio !== anio || partes.mes !== indiceMes || partes.dia !== dia) return null
  return { anio, indiceMes, dia }
}

export function rangoDiaLaPazDesdeClave(clave: string): RangoFechas | null {
  const partes = analizarClaveFecha(clave)
  if (!partes) return null
  const inicio = desdePartesLaPaz(partes.anio, partes.indiceMes, partes.dia, 0, 0, 0, 0)
  const fin = new Date(inicio.getTime() + MS_DIA - 1)
  return { inicio, fin, claveFecha: clave }
}

export function periodoAnterior(inicio: Date, fin: Date): { inicio: Date; fin: Date } {
  const duracion = fin.getTime() - inicio.getTime() + 1
  const finAnterior = new Date(inicio.getTime() - 1)
  const inicioAnterior = new Date(finAnterior.getTime() - duracion + 1)
  return { inicio: inicioAnterior, fin: finAnterior }
}

export function enumerarClavesFecha(inicio: Date, fin: Date): string[] {
  const claves: string[] = []
  const primero = rangoDiaLaPaz(inicio).inicio
  let cursor = primero
  let limite = 0
  while (cursor.getTime() <= fin.getTime() && limite < 1000) {
    claves.push(claveFechaLaPaz(cursor))
    cursor = new Date(cursor.getTime() + MS_DIA)
    limite += 1
  }
  return claves
}

export function claveFechaAFecha(clave: string): Date {
  const partes = analizarClaveFecha(clave)
  if (!partes) return new Date(Number.NaN)
  return desdePartesLaPaz(partes.anio, partes.indiceMes, partes.dia, 12)
}

export function esClaveFechaValida(clave: string): boolean {
  return analizarClaveFecha(clave) !== null
}

export function valorEntradaMes(fecha: Date = new Date()): string {
  const { anio, mes } = obtenerPartesLaPaz(fecha)
  return `${anio}-${String(mes + 1).padStart(2, '0')}`
}
