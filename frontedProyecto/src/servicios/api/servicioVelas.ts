import type {
  VelaDTO,
  ConsultaListaVelas,
  EntradaCrearVela,
  Paginado,
  MovimientoStockDTO,
  EntradaActualizarVela,
} from '../../tipos'
import type { ServicioVelas } from '../contratos'
import { solicitudApi } from './http'

export class ServicioApiVelas implements ServicioVelas {
  /** GET /velas?search=&category=&aroma=&featured=&active=&deleted=&sort=&page=&pageSize= */
  async listar(consulta: ConsultaListaVelas = {}): Promise<Paginado<VelaDTO>> {
    return solicitudApi<Paginado<VelaDTO>>('/velas', {
      consulta: {
        page: consulta.page,
        pageSize: consulta.pageSize,
        search: consulta.search,
        category: consulta.category,
        aroma: consulta.aroma,
        featured: consulta.featured,
        active: consulta.active,
        deleted: consulta.deleted,
        sort: consulta.sort,
      },
    })
  }

  /** GET /velas/:id */
  async obtenerPorId(id: string): Promise<VelaDTO> {
    return solicitudApi<VelaDTO>(`/velas/${encodeURIComponent(id)}`)
  }

  /** GET /velas/aromas -> string[] */
  async listarAromas(): Promise<string[]> {
    return solicitudApi<string[]>('/velas/aromas')
  }

  /**
   * POST /velas (rol owner)
   * La imagen viaja en `imageUrl` como data URL procesada en el navegador.
   */
  async crear(entrada: EntradaCrearVela): Promise<VelaDTO> {
    return solicitudApi<VelaDTO>('/velas', { metodo: 'POST', cuerpo: entrada })
  }

  /** PATCH /velas/:id (rol owner) */
  async actualizar(id: string, entrada: EntradaActualizarVela): Promise<VelaDTO> {
    return solicitudApi<VelaDTO>(`/velas/${encodeURIComponent(id)}`, {
      metodo: 'PATCH',
      cuerpo: entrada,
    })
  }

  /** DELETE /velas/:id (rol owner) — eliminación lógica en el backend. */
  async eliminar(id: string): Promise<void> {
    await solicitudApi<void>(`/velas/${encodeURIComponent(id)}`, { metodo: 'DELETE' })
  }

  /** POST /velas/:id/restore (rol owner) — restaura una vela eliminada. */
  async restaurar(id: string): Promise<VelaDTO> {
    return solicitudApi<VelaDTO>(`/velas/${encodeURIComponent(id)}/restore`, {
      metodo: 'POST',
    })
  }

  /** GET /velas/:id/stock-movements (rol owner) */
  async listarMovimientosStock(idVela: string): Promise<MovimientoStockDTO[]> {
    return solicitudApi<MovimientoStockDTO[]>(
      `/velas/${encodeURIComponent(idVela)}/stock-movements`,
    )
  }
}
