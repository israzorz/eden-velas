import type { ConsultaPaginacion } from './comun'

export const CATEGORIAS_VELA = [
  'Relajante',
  'Amaderado',
  'Energizante',
  'Romántico',
  'Floral',
  'Cítrico',
] as const

export type CategoriaVela = (typeof CATEGORIAS_VELA)[number]

export const ILUSTRACIONES_VELA = ['jar', 'single', 'trio'] as const
export type IlustracionVela = (typeof ILUSTRACIONES_VELA)[number]

export type OrdenVela = 'featured' | 'price-asc' | 'price-desc' | 'name-asc' | 'newest'

export interface VelaDTO {
  id: string
  name: string
  aroma: string
  category: CategoriaVela
  description: string
  notes: string[]
  price: number
  stock: number
  /** Stock mínimo: al llegar a este valor (o menos) la vela entra en alerta. */
  minStock: number
  weightGrams: number
  burnHours: number
  color: string
  illustration: IlustracionVela
  /**
   * Foto de la vela. El backend devuelve una URL pública; al crear o editar se
   * puede enviar una data URL procesada en el navegador.
   */
  imageUrl: string | null
  featured: boolean
  active: boolean
  /** ISO 8601 UTC cuando se eliminó de forma lógica; null si sigue vigente. */
  deletedAt: string | null
  createdAt: string
  updatedAt: string
}

export type Vela = VelaDTO

export interface ConsultaListaVelas extends ConsultaPaginacion {
  search?: string
  category?: CategoriaVela
  aroma?: string
  featured?: boolean
  active?: boolean
  /**
   * true  -> solo velas eliminadas lógicamente.
   * false -> solo velas vigentes.
   * undefined -> velas vigentes (las eliminadas no se listan por defecto).
   */
  deleted?: boolean
  sort?: OrdenVela
}

export interface EntradaCrearVela {
  name: string
  aroma: string
  category: CategoriaVela
  description: string
  notes: string[]
  price: number
  stock: number
  minStock: number
  weightGrams: number
  burnHours: number
  color: string
  illustration: IlustracionVela
  imageUrl?: string | null
  featured?: boolean
  active?: boolean
}

export type EntradaActualizarVela = Partial<EntradaCrearVela>

export type TipoMovimientoStock = 'entrada' | 'salida' | 'venta' | 'anulacion' | 'ajuste'

export const TIPOS_MOVIMIENTO_STOCK: readonly TipoMovimientoStock[] = [
  'entrada',
  'salida',
  'venta',
  'anulacion',
  'ajuste',
]

export const ETIQUETAS_MOVIMIENTO_STOCK: Record<TipoMovimientoStock, string> = {
  entrada: 'Entrada',
  salida: 'Salida',
  venta: 'Venta',
  anulacion: 'Anulación',
  ajuste: 'Ajuste',
}

/**
 * Entrada de un movimiento manual de inventario.
 * Toda variación de stock del sistema pasa por este camino (ventas,
 * anulaciones y ajustes manuales usan el mismo método del servicio).
 */
export interface EntradaAjusteStock {
  /** entrada (+), salida (-) o ajuste de conteo (según `direction`). */
  type: 'entrada' | 'salida' | 'ajuste'
  /** Solo aplica para type='ajuste': sumar o restar la cantidad. */
  direction: 'sumar' | 'restar'
  /** Cantidad entera positiva. */
  quantity: number
  /** Motivo del movimiento (mínimo 3 caracteres). */
  reason: string
  /** Nota libre opcional. */
  note?: string
}

export interface EntradaMovimientoStock extends EntradaAjusteStock {
  candleId: string
}

export interface MovimientoStockDTO {
  id: string
  candleId: string
  candleName: string
  type: TipoMovimientoStock
  /** Cantidad absoluta movida (siempre positiva). */
  quantity: number
  /** Variación firmada aplicada al stock. */
  delta: number
  previousStock: number
  newStock: number
  /** Motivo del movimiento. */
  reason: string
  /** Nota libre opcional. */
  note?: string
  userId?: string
  userName?: string
  /** ISO 8601 UTC. */
  createdAt: string
}

export interface ConsultaListaMovimientosStock extends ConsultaPaginacion {
  candleId?: string
  type?: TipoMovimientoStock
  userId?: string
  /** ISO 8601 UTC. */
  from?: string
  /** ISO 8601 UTC. */
  to?: string
}

export type NivelStock = 'normal' | 'bajo' | 'agotado'

export interface EstadoStockDTO {
  id: string
  name: string
  category: CategoriaVela
  color: string
  illustration: IlustracionVela
  imageUrl: string | null
  active: boolean
  deletedAt: string | null
  stock: number
  minStock: number
  state: NivelStock
}

export interface ConsultaEstadoStock extends ConsultaPaginacion {
  search?: string
  state?: NivelStock
  /** Incluye también las velas eliminadas lógicamente. */
  includeDeleted?: boolean
}
