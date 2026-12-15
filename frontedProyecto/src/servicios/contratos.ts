import type {
  RegistroAccesoDTO,
  ConsultaListaRegistrosAcceso,
  SesionAutenticacionDTO,
  VelaDTO,
  ConsultaListaVelas,
  EntradaCrearVela,
  EntradaCrearVenta,
  EntradaCrearVendedora,
  PanelDTO,
  EntradaInicioSesion,
  Paginado,
  EntradaRecuperacionContrasena,
  SolicitudRecuperacionContrasenaDTO,
  EntradaRegistro,
  ReporteDTO,
  ConsultaReporte,
  VentaDTO,
  ConsultaListaVentas,
  ConsultaListaVendedoras,
  MovimientoStockDTO,
  EntradaMovimientoStock,
  ConsultaListaMovimientosStock,
  EstadoStockDTO,
  ConsultaEstadoStock,
  ResumenVentasHoyDTO,
  EntradaActualizarVela,
  EntradaActualizarVendedora,
  EstadoCuentaUsuario,
  UsuarioDTO,
} from '../tipos'
import type { CodigoErrorServicio } from '../tipos'

export class ErrorServicio extends Error {
  readonly code: CodigoErrorServicio
  /** ISO 8601 UTC. El backend lo envía cuando la cuenta está bloqueada temporalmente. */
  readonly lockedUntil?: string

  constructor(mensaje: string, codigo: CodigoErrorServicio = 'UNKNOWN', bloqueadaHasta?: string) {
    super(mensaje)
    this.name = 'ErrorServicio'
    this.code = codigo
    this.lockedUntil = bloqueadaHasta
  }
}

export function esErrorServicio(error: unknown): error is ErrorServicio {
  return error instanceof ErrorServicio
}

export function aErrorServicio(error: unknown): ErrorServicio {
  if (esErrorServicio(error)) return error
  if (error instanceof Error) return new ErrorServicio(error.message, 'UNKNOWN')
  return new ErrorServicio('Ocurrió un error inesperado. Intenta nuevamente.', 'UNKNOWN')
}

export interface ServicioAutenticacion {
  iniciarSesion(entrada: EntradaInicioSesion): Promise<SesionAutenticacionDTO>
  /**
   * Registro público de vendedoras. La cuenta queda con status='pending'
   * hasta que la dueña la apruebe desde /admin/vendedoras.
   */
  registrar(entrada: EntradaRegistro): Promise<void>
  cerrarSesion(): Promise<void>
  obtenerSesion(): Promise<UsuarioDTO | null>
  /** Paso 1 de la recuperación: el backend envía el código por correo. */
  solicitarRecuperacionContrasena(identificador: string, correo: string): Promise<SolicitudRecuperacionContrasenaDTO>
  /** Paso 2: el backend valida el código y actualiza la contraseña. */
  completarRecuperacionContrasena(entrada: EntradaRecuperacionContrasena): Promise<void>
  /** Paso alternativo: envía la contraseña actual por correo (modo demostración). */
  enviarContrasenaPorCorreo(identifier: string): Promise<{ message: string }>
  /** CAPTCHA visual con letras: devuelve el id y la imagen (SVG data URI). */
  obtenerCaptcha(): Promise<{ id: string; imagen: string }>
  verificarCaptcha(datos: { captchaId: string; respuesta: string }): Promise<{ valido: boolean; mensaje: string }>
}

export interface ServicioVelas {
  listar(consulta?: ConsultaListaVelas): Promise<Paginado<VelaDTO>>
  obtenerPorId(id: string): Promise<VelaDTO>
  listarAromas(): Promise<string[]>
  crear(entrada: EntradaCrearVela): Promise<VelaDTO>
  actualizar(id: string, entrada: EntradaActualizarVela): Promise<VelaDTO>
  /** Eliminación lógica: la vela deja de verse pero no se borra. */
  eliminar(id: string): Promise<void>
  /** Restaura una vela eliminada lógicamente. */
  restaurar(id: string): Promise<VelaDTO>
  listarMovimientosStock(idVela: string): Promise<MovimientoStockDTO[]>
}

export interface ServicioVendedoras {
  listar(consulta?: ConsultaListaVendedoras): Promise<Paginado<UsuarioDTO>>
  obtenerPorId(id: string): Promise<UsuarioDTO>
  crear(entrada: EntradaCrearVendedora): Promise<UsuarioDTO>
  actualizar(id: string, entrada: EntradaActualizarVendedora): Promise<UsuarioDTO>
  establecerActivo(id: string, activo: boolean): Promise<UsuarioDTO>
  /** Aprueba o rechaza una cuenta pendiente de aprobación. */
  establecerEstado(id: string, estado: EstadoCuentaUsuario): Promise<UsuarioDTO>
  /** Desbloquea una cuenta bloqueada por intentos fallidos. */
  desbloquear(id: string): Promise<UsuarioDTO>
  eliminar(id: string): Promise<void>
}

/**
 * ÚNICA puerta de variación del stock. Ventas, anulaciones y ajustes manuales
 * pasan por aquí para que cada cambio quede registrado como StockMovement.
 */
export interface ServicioInventario {
  registrarMovimiento(entrada: EntradaMovimientoStock): Promise<MovimientoStockDTO>
  listarMovimientos(consulta?: ConsultaListaMovimientosStock): Promise<Paginado<MovimientoStockDTO>>
  obtenerEstadoStock(consulta?: ConsultaEstadoStock): Promise<Paginado<EstadoStockDTO>>
}

/** Registro de accesos al sistema (/admin/accesos). */
export interface ServicioRegistrosAcceso {
  listar(consulta?: ConsultaListaRegistrosAcceso): Promise<Paginado<RegistroAccesoDTO>>
}

export interface ServicioVentas {
  crear(entrada: EntradaCrearVenta): Promise<VentaDTO>
  listar(consulta?: ConsultaListaVentas): Promise<Paginado<VentaDTO>>
  obtenerPorId(id: string): Promise<VentaDTO>
  listarHoy(): Promise<ResumenVentasHoyDTO>
  anularVenta(id: string): Promise<VentaDTO>
}

export interface ServicioReportes {
  obtenerPanel(): Promise<PanelDTO>
  obtenerReporte(consulta: ConsultaReporte): Promise<ReporteDTO>
  /** Exporta el reporte como archivo PDF para descargar. */
  obtenerReportePdf(consulta: ConsultaReporte): Promise<Blob>
}

export interface Servicios {
  servicioAutenticacion: ServicioAutenticacion
  servicioVelas: ServicioVelas
  servicioVendedoras: ServicioVendedoras
  servicioVentas: ServicioVentas
  servicioReportes: ServicioReportes
  servicioInventario: ServicioInventario
  servicioRegistrosAcceso: ServicioRegistrosAcceso
}

export function paginar<T>(
  elementos: T[],
  pagina = 1,
  tamanoPagina = 20,
): Paginado<T> {
  const tamanoPaginaSeguro = Math.max(1, Math.min(100, Math.floor(tamanoPagina)))
  const totalPaginas = Math.max(1, Math.ceil(elementos.length / tamanoPaginaSeguro))
  const paginaSegura = Math.max(1, Math.min(totalPaginas, Math.floor(pagina)))
  const inicio = (paginaSegura - 1) * tamanoPaginaSeguro
  return {
    items: elementos.slice(inicio, inicio + tamanoPaginaSeguro),
    total: elementos.length,
    page: paginaSegura,
    pageSize: tamanoPaginaSeguro,
    totalPages: totalPaginas,
  }
}
