import type { RegistroAccesoDTO, ConsultaListaRegistrosAcceso, Paginado } from '../../tipos'
import type { ServicioRegistrosAcceso } from '../contratos'
import { solicitudApi } from './http'

/**
 * Cliente HTTP del registro de accesos.
 * La IP, el navegador y el sistema operativo los captura el backend.
 */
export class ServicioApiRegistrosAcceso implements ServicioRegistrosAcceso {
  /** GET /access-logs?username=&event=&from=&to=&page=&pageSize= (rol owner) */
  async listar(consulta: ConsultaListaRegistrosAcceso = {}): Promise<Paginado<RegistroAccesoDTO>> {
    return solicitudApi<Paginado<RegistroAccesoDTO>>('/access-logs', {
      consulta: {
        username: consulta.username,
        event: consulta.event,
        from: consulta.from,
        to: consulta.to,
        page: consulta.page,
        pageSize: consulta.pageSize,
      },
    })
  }
}
