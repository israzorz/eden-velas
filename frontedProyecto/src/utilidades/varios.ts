export function combinarClases(...partes: Array<string | false | null | undefined>): string {
  return partes.filter(Boolean).join(' ')
}

export function crearId(prefijo: string): string {
  const aleatorio =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`
  return `${prefijo}_${aleatorio}`
}

export function mulberry32(semilla: number): () => number {
  let estado = semilla
  return () => {
    estado += 0x6d2b79f5
    let t = estado
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function limitar(valor: number, minimo: number, maximo: number): number {
  return Math.min(Math.max(valor, minimo), maximo)
}
