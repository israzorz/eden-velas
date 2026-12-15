import { Ban, CalendarDays, RefreshCw, Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Etiqueta } from '../../componentes/interfaz/Etiqueta'
import { Boton } from '../../componentes/interfaz/Boton'
import { DialogoConfirmacion } from '../../componentes/interfaz/DialogoConfirmacion'
import { Campo } from '../../componentes/interfaz/Campo'
import { Paginacion } from '../../componentes/interfaz/Paginacion'
import {
  EstadoVacio,
  EstadoError,
  AlertaEnLinea,
  EstadoCarga,
} from '../../componentes/interfaz/Estados'
import { useTituloDocumento } from '../../hooks/useTituloDocumento'
import { servicioVentas, servicioVendedoras, aErrorServicio } from '../../servicios'
import {
  ETIQUETAS_METODO_PAGO,
  type Paginado,
  type VentaDTO,
  type EstadoVenta,
  type UsuarioDTO,
} from '../../tipos'
import { formatearMoneda, formatearFechaCorta, formatearHora } from '../../utilidades/formato'
import { rangoDiaLaPazDesdeClave, claveFechaHoy } from '../../utilidades/fechas'

type FiltroEstado = EstadoVenta | 'all'

const TAMANO_PAGINA = 15

function primerDiaDelMesActual(): string {
  return `${claveFechaHoy().slice(0, 8)}01`
}

export function PaginaHistorialVentas() {
  useTituloDocumento('Historial de ventas')
  const [desde, establecerDesde] = useState(primerDiaDelMesActual)
  const [hasta, establecerHasta] = useState(claveFechaHoy)
  const [idVendedora, establecerIdVendedora] = useState('')
  const [estado, establecerEstado] = useState<FiltroEstado>('all')
  const [busqueda, establecerBusqueda] = useState('')
  const [pagina, establecerPagina] = useState(1)
  const [resultado, establecerResultado] = useState<Paginado<VentaDTO> | null>(null)
  const [vendedoras, establecerVendedoras] = useState<UsuarioDTO[]>([])
  const [cargando, establecerCargando] = useState(true)
  const [error, establecerError] = useState<string | null>(null)
  const [errorRango, establecerErrorRango] = useState<string | null>(null)
  const [claveRecarga, establecerClaveRecarga] = useState(0)
  const [exito, establecerExito] = useState<string | null>(null)
  const [errorAccion, establecerErrorAccion] = useState<string | null>(null)
  const [ventaAnulando, establecerVentaAnulando] = useState<VentaDTO | null>(null)
  const [anulando, establecerAnulando] = useState(false)

  useEffect(() => {
    let activo = true
    servicioVendedoras
      .listar({ pageSize: 100 })
      .then((elementos) => {
        if (activo) establecerVendedoras(elementos.items)
      })
      .catch(() => {
        if (activo) establecerVendedoras([])
      })
    return () => {
      activo = false
    }
  }, [])

  useEffect(() => {
    const rangoDesde = desde ? rangoDiaLaPazDesdeClave(desde) : null
    const rangoHasta = hasta ? rangoDiaLaPazDesdeClave(hasta) : null
    if (desde && !rangoDesde) {
      establecerErrorRango('La fecha inicial no es válida.')
      establecerCargando(false)
      return
    }
    if (hasta && !rangoHasta) {
      establecerErrorRango('La fecha final no es válida.')
      establecerCargando(false)
      return
    }
    if (rangoDesde && rangoHasta && rangoDesde.inicio.getTime() > rangoHasta.inicio.getTime()) {
      establecerErrorRango('La fecha inicial no puede ser posterior a la fecha final.')
      establecerCargando(false)
      return
    }

    establecerErrorRango(null)
    let activo = true
    establecerCargando(true)
    establecerError(null)
    servicioVentas
      .listar({
        from: rangoDesde?.inicio.toISOString(),
        to: rangoHasta?.fin.toISOString(),
        sellerId: idVendedora || undefined,
        status: estado,
        search: busqueda.trim() || undefined,
        page: pagina,
        pageSize: TAMANO_PAGINA,
      })
      .then((elementos) => {
        if (!activo) return
        establecerResultado(elementos)
        establecerCargando(false)
      })
      .catch((causa) => {
        if (!activo) return
        establecerError(aErrorServicio(causa).message)
        establecerCargando(false)
      })
    return () => {
      activo = false
    }
  }, [desde, hasta, idVendedora, estado, busqueda, pagina, claveRecarga])

  function reiniciarFiltros() {
    establecerDesde(primerDiaDelMesActual())
    establecerHasta(claveFechaHoy())
    establecerIdVendedora('')
    establecerEstado('all')
    establecerBusqueda('')
    establecerPagina(1)
  }

  async function manejarAnulacion() {
    if (!ventaAnulando) return
    establecerAnulando(true)
    establecerErrorAccion(null)
    try {
      await servicioVentas.anularVenta(ventaAnulando.id)
      establecerExito(
        `La venta ${ventaAnulando.code} fue anulada y el stock de sus velas volvió al inventario.`,
      )
      establecerVentaAnulando(null)
      establecerClaveRecarga((clave) => clave + 1)
    } catch (causa) {
      establecerErrorAccion(aErrorServicio(causa).message)
    } finally {
      establecerAnulando(false)
    }
  }

  const tieneFiltros =
    desde !== primerDiaDelMesActual() ||
    hasta !== claveFechaHoy() ||
    idVendedora !== '' ||
    estado !== 'all' ||
    busqueda !== ''

  return (
    <div className="staff-page">
      <header className="page-heading">
        <div>
          <p className="eyebrow">Ventas</p>
          <h1>Historial de ventas</h1>
          <p className="page-heading__lead">
            Filtra por fecha, vendedora o estado. Si anulas una venta, el stock de sus velas se
            restituye automáticamente.
          </p>
        </div>
        <div className="page-heading__actions">
          <Boton
            variante="outline"
            onClick={() => establecerClaveRecarga((clave) => clave + 1)}
            icono={<RefreshCw size={15} />}
            cargando={cargando}
          >
            Actualizar
          </Boton>
        </div>
      </header>

      {exito ? <AlertaEnLinea tono="success">{exito}</AlertaEnLinea> : null}
      {errorAccion ? <AlertaEnLinea tono="error">{errorAccion}</AlertaEnLinea> : null}

      <section className="panel" aria-labelledby="sales-history-title">
        <div className="panel__header panel__header--filters">
          <div>
            <h2 id="sales-history-title">Movimiento de ventas</h2>
            <p>Las ventas anuladas no suman a los reportes.</p>
          </div>
          <div className="history-filters">
            <Campo etiqueta="Desde" htmlFor="sales-from">
              <input
                id="sales-from"
                className="input"
                type="date"
                value={desde}
                onChange={(evento) => {
                  establecerDesde(evento.target.value)
                  establecerPagina(1)
                }}
              />
            </Campo>
            <Campo etiqueta="Hasta" htmlFor="sales-to">
              <input
                id="sales-to"
                className="input"
                type="date"
                value={hasta}
                onChange={(evento) => {
                  establecerHasta(evento.target.value)
                  establecerPagina(1)
                }}
              />
            </Campo>
            <Campo etiqueta="Vendedora" htmlFor="sales-seller">
              <select
                id="sales-seller"
                className="select"
                value={idVendedora}
                onChange={(evento) => {
                  establecerIdVendedora(evento.target.value)
                  establecerPagina(1)
                }}
              >
                <option value="">Todas</option>
                {vendedoras.map((vendedora) => (
                  <option key={vendedora.id} value={vendedora.id}>
                    {vendedora.fullName}
                  </option>
                ))}
              </select>
            </Campo>
            <Campo etiqueta="Estado" htmlFor="sales-status">
              <select
                id="sales-status"
                className="select"
                value={estado}
                onChange={(evento) => {
                  establecerEstado(evento.target.value as FiltroEstado)
                  establecerPagina(1)
                }}
              >
                <option value="all">Todas</option>
                <option value="completed">Completadas</option>
                <option value="voided">Anuladas</option>
              </select>
            </Campo>
            <Campo etiqueta="Buscar" htmlFor="sales-search">
              <div className="search-input">
                <Search size={16} aria-hidden="true" />
                <input
                  id="sales-search"
                  type="search"
                  className="input"
                  placeholder="Código, vela, nota…"
                  value={busqueda}
                  onChange={(evento) => {
                    establecerBusqueda(evento.target.value)
                    establecerPagina(1)
                  }}
                />
              </div>
            </Campo>
            {tieneFiltros ? (
              <Boton
                variante="ghost"
                tamano="sm"
                onClick={reiniciarFiltros}
                icono={<CalendarDays size={14} />}
                className="history-filters__reset"
              >
                Mes actual
              </Boton>
            ) : null}
          </div>
        </div>

        {errorRango ? <AlertaEnLinea tono="warning">{errorRango}</AlertaEnLinea> : null}

        {cargando && !resultado ? <EstadoCarga etiqueta="Cargando ventas…" /> : null}

        {!cargando && error ? (
          <EstadoError mensaje={error} alReintentar={() => establecerClaveRecarga((clave) => clave + 1)} />
        ) : null}

        {!cargando && !error && !errorRango && resultado && resultado.items.length === 0 ? (
          <EstadoVacio
            titulo="No hay ventas para esos filtros"
            descripcion="Cambia las fechas, elige otra vendedora o limpia los filtros para ver todo el historial."
            accion={
              <Boton variante="primary" onClick={reiniciarFiltros}>
                Ver el mes actual
              </Boton>
            }
          />
        ) : null}

        {!cargando && !error && !errorRango && resultado && resultado.items.length > 0 ? (
          <>
            <div className="table-wrap">
              <table className="data-table data-table--sales">
                <thead>
                  <tr>
                    <th scope="col">Venta</th>
                    <th scope="col">Fecha y hora</th>
                    <th scope="col">Vendedora</th>
                    <th scope="col">Pago</th>
                    <th scope="col">Total</th>
                    <th scope="col">Estado</th>
                    <th scope="col" className="table-actions-head">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {resultado.items.map((venta) => (
                    <tr key={venta.id}>
                      <td>
                        <strong>{venta.code}</strong>
                        <span className="table-subtext table-subtext--clamp">
                          {venta.items
                            .map((elemento) => `${elemento.quantity} × ${elemento.candleName}`)
                            .join(' · ')}
                        </span>
                      </td>
                      <td>
                        {formatearFechaCorta(venta.createdAt)}
                        <span className="table-subtext">{formatearHora(venta.createdAt)}</span>
                      </td>
                      <td>{venta.sellerName}</td>
                      <td>{ETIQUETAS_METODO_PAGO[venta.paymentMethod]}</td>
                      <td className="table-number">{formatearMoneda(venta.total)}</td>
                      <td>
                        <Etiqueta tono={venta.status === 'completed' ? 'success' : 'danger'}>
                          {venta.status === 'completed' ? 'Completada' : 'Anulada'}
                        </Etiqueta>
                        {venta.status === 'voided' && venta.voidedByName ? (
                          <span className="table-subtext">por {venta.voidedByName}</span>
                        ) : null}
                      </td>
                      <td>
                        <div className="table-actions">
                          <Boton
                            variante="ghost"
                            tamano="sm"
                            onClick={() => {
                              establecerErrorAccion(null)
                              establecerExito(null)
                              establecerVentaAnulando(venta)
                            }}
                            disabled={venta.status === 'voided'}
                            icono={<Ban size={14} />}
                          >
                            Anular
                          </Boton>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Paginacion
              pagina={resultado.page}
              tamanoPagina={resultado.pageSize}
              total={resultado.total}
              totalPaginas={resultado.totalPages}
              alCambiarPagina={establecerPagina}
              etiquetaElemento="ventas"
            />
          </>
        ) : null}
      </section>

      <DialogoConfirmacion
        abierto={ventaAnulando !== null}
        titulo={`¿Anular la venta ${ventaAnulando?.code ?? ''}?`}
        mensaje={
          ventaAnulando
            ? `Se anulará la venta por ${formatearMoneda(ventaAnulando.total)} realizada por ${ventaAnulando.sellerName}. Las velas volverán al stock y la venta dejará de contar en los reportes. Esta acción no se puede deshacer.`
            : ''
        }
        etiquetaConfirmar="Anular venta"
        cargando={anulando}
        alConfirmar={manejarAnulacion}
        alCerrar={() => {
          if (!anulando) establecerVentaAnulando(null)
        }}
      />
    </div>
  )
}
