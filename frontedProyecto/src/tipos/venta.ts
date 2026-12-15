import type { CategoriaVela } from './vela'
import type { ConsultaPaginacion } from './comun'

export const METODOS_PAGO = ['efectivo', 'qr', 'transferencia'] as const
export type MetodoPago = (typeof METODOS_PAGO)[number]

export const ETIQUETAS_METODO_PAGO: Record<MetodoPago, string> = {
  efectivo: 'Efectivo',
  qr: 'QR',
  transferencia: 'Transferencia',
}

export type EstadoVenta = 'completed' | 'voided'

export interface ItemVentaDTO {
  candleId: string
  candleName: string
  category: CategoriaVela
  quantity: number
  unitPrice: number
  subtotal: number
}

export interface VentaDTO {
  id: string
  code: string
  sellerId: string
  sellerName: string
  items: ItemVentaDTO[]
  total: number
  paymentMethod: MetodoPago
  note: string
  status: EstadoVenta
  createdAt: string
  voidedAt?: string
  voidedBy?: string
  voidedByName?: string
}

export interface EntradaCrearVenta {
  items: Array<{ candleId: string; quantity: number }>
  paymentMethod: MetodoPago
  note?: string
}

export interface ConsultaListaVentas extends ConsultaPaginacion {
  from?: string
  to?: string
  sellerId?: string
  status?: EstadoVenta | 'all'
  search?: string
}

export interface ResumenVentasHoyDTO {
  date: string
  salesCount: number
  candlesSold: number
  total: number
  sales: VentaDTO[]
}
