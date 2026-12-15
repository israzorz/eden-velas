import type { VelaDTO } from './vela'
import type { MetodoPago, VentaDTO } from './venta'

export type TipoRangoReporte = 'day' | 'month' | 'custom'

export interface ConsultaReporte {
  range: TipoRangoReporte
  /** Fecha YYYY-MM-DD interpretada en America/La_Paz (solo para range=custom). */
  from?: string
  /** Fecha YYYY-MM-DD interpretada en America/La_Paz (solo para range=custom). */
  to?: string
}

export interface PeriodoReporteDTO {
  from: string
  to: string
  label: string
}

export interface MetricaReporteDTO {
  totalSold: number
  salesCount: number
  averageTicket: number
  candlesSold: number
}

export interface ComparacionDTO {
  current: MetricaReporteDTO
  previous: MetricaReporteDTO
  totalSoldPct: number | null
  salesCountPct: number | null
  averageTicketPct: number | null
}

export interface VentasPorDiaDTO {
  date: string
  label: string
  total: number
  count: number
}

export interface VelaMasVendidaDTO {
  candleId: string
  name: string
  category: string
  quantity: number
  total: number
}

export interface VentasPorHoraDTO {
  hour: number
  label: string
  total: number
  count: number
}

export interface VentasPorVendedoraDTO {
  sellerId: string
  sellerName: string
  salesCount: number
  quantity: number
  total: number
}

export interface VentasPorCategoriaDTO {
  category: string
  quantity: number
  total: number
}

export interface VentasPorMetodoPagoDTO {
  method: MetodoPago
  label: string
  count: number
  total: number
}

export interface ReporteDTO {
  period: PeriodoReporteDTO
  previousPeriod: PeriodoReporteDTO
  summary: MetricaReporteDTO
  comparison: ComparacionDTO
  salesByDay: VentasPorDiaDTO[]
  topCandles: VelaMasVendidaDTO[]
  salesByHour: VentasPorHoraDTO[]
  bySeller: VentasPorVendedoraDTO[]
  byCategory: VentasPorCategoriaDTO[]
  byPaymentMethod: VentasPorMetodoPagoDTO[]
  lowStock: VelaDTO[]
  generatedAt: string
}

export interface PanelDTO {
  today: MetricaReporteDTO
  month: MetricaReporteDTO
  lowStock: VelaDTO[]
  activeCandles: number
  totalCandles: number
  recentSales: VentaDTO[]
  todayBySeller: VentasPorVendedoraDTO[]
}
