import type {
  EntradaCrearVenta,
  Paginado,
  VentaDTO,
  ConsultaListaVentas,
  ResumenVentasHoyDTO,
} from '../../tipos'
import type { ServicioVentas } from '../contratos'
import { solicitudApi } from './http'

export class ServicioApiVentas implements ServicioVentas {
  /** POST /sales { items, paymentMethod, note } (rol seller u owner; el vendedor sale del JWT) */
  async crear(entrada: EntradaCrearVenta): Promise<VentaDTO> {
    return solicitudApi<VentaDTO>('/sales', {
      metodo: 'POST',
      cuerpo: {
        ...entrada,
        items: entrada.items.map(({ candleId, quantity }) => ({ velaId: candleId, quantity })),
      },
    })
  }

  /** GET /sales?from=&to=&sellerId=&status=&search=&page=&pageSize= */
  async listar(consulta: ConsultaListaVentas = {}): Promise<Paginado<VentaDTO>> {
    return solicitudApi<Paginado<VentaDTO>>('/sales', {
      consulta: {
        from: consulta.from,
        to: consulta.to,
        sellerId: consulta.sellerId,
        status: consulta.status,
        search: consulta.search,
        page: consulta.page,
        pageSize: consulta.pageSize,
      },
    })
  }

  /** GET /sales/:id */
  async obtenerPorId(id: string): Promise<VentaDTO> {
    return solicitudApi<VentaDTO>(`/sales/${encodeURIComponent(id)}`)
  }

  /** GET /sales/today -> resumen del vendedor autenticado */
  async listarHoy(): Promise<ResumenVentasHoyDTO> {
    return solicitudApi<ResumenVentasHoyDTO>('/sales/today')
  }

  /** POST /sales/:id/void (rol owner) */
  async anularVenta(id: string): Promise<VentaDTO> {
    return solicitudApi<VentaDTO>(`/sales/${encodeURIComponent(id)}/void`, { metodo: 'POST' })
  }
}
