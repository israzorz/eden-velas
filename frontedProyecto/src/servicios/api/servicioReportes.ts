import type { PanelDTO, ReporteDTO, ConsultaReporte } from '../../tipos'
import type { ServicioReportes } from '../contratos'
import { solicitudApi } from './http'

export class ServicioApiReportes implements ServicioReportes {
  /** GET /reports/dashboard (rol owner) */
  async obtenerPanel(): Promise<PanelDTO> {
    return solicitudApi<PanelDTO>('/reports/dashboard')
  }

  /**
   * GET /reports?range=day|month|custom&from=YYYY-MM-DD&to=YYYY-MM-DD (rol owner)
   * El backend debe devolver el ReporteDTO ya agregado, con las fechas en America/La_Paz.
   */
  async obtenerReporte(consulta: ConsultaReporte): Promise<ReporteDTO> {
    return solicitudApi<ReporteDTO>('/reports', {
      consulta: { range: consulta.range, from: consulta.from, to: consulta.to },
    })
  }

  /** GET /reports/export?range=day|month|custom&from=YYYY-MM-DD&to=YYYY-MM-DD (rol owner) */
  async obtenerReportePdf(consulta: ConsultaReporte): Promise<Blob> {
    return solicitudApi<Blob>('/reports/export', {
      consulta: { range: consulta.range, from: consulta.from, to: consulta.to },
      respuestaBlob: true,
    })
  }
}
