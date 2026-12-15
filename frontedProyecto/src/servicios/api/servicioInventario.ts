import type {
  Paginado,
  MovimientoStockDTO,
  EntradaMovimientoStock,
  ConsultaListaMovimientosStock,
  EstadoStockDTO,
  ConsultaEstadoStock,
} from '../../tipos'
import type { ServicioInventario } from '../contratos'
import { solicitudApi } from './http'

/**
 * Cliente HTTP del control de inventario.
 * Todo cambio de stock pasa por estos endpoints (ventas, anulaciones y
 * ajustes manuales comparten el mismo camino en el backend).
 */
export class ServicioApiInventario implements ServicioInventario {
  /** POST /inventory/movements { velaId, type, direction, quantity, reason, note } (rol owner) */
  async registrarMovimiento(entrada: EntradaMovimientoStock): Promise<MovimientoStockDTO> {
    const { candleId, ...datosMovimiento } = entrada
    return solicitudApi<MovimientoStockDTO>('/inventory/movements', {
      metodo: 'POST',
      cuerpo: { ...datosMovimiento, velaId: candleId },
    })
  }

  /** GET /inventory/movements?velaId=&type=&userId=&from=&to=&page=&pageSize= (rol owner) */
  async listarMovimientos(consulta: ConsultaListaMovimientosStock = {}): Promise<Paginado<MovimientoStockDTO>> {
    return solicitudApi<Paginado<MovimientoStockDTO>>('/inventory/movements', {
      consulta: {
        velaId: consulta.candleId,
        type: consulta.type,
        userId: consulta.userId,
        from: consulta.from,
        to: consulta.to,
        page: consulta.page,
        pageSize: consulta.pageSize,
      },
    })
  }

  /** GET /inventory/stock?search=&state=&page=&pageSize= (personal autenticado, solo lectura) */
  async obtenerEstadoStock(consulta: ConsultaEstadoStock = {}): Promise<Paginado<EstadoStockDTO>> {
    return solicitudApi<Paginado<EstadoStockDTO>>('/inventory/stock', {
      consulta: {
        search: consulta.search,
        state: consulta.state,
        includeDeleted: consulta.includeDeleted,
        page: consulta.page,
        pageSize: consulta.pageSize,
      },
    })
  }
}
