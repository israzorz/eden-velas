import { AlertTriangle, ArrowDownLeft, ArrowUpRight, History, PackagePlus, Search, X } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { TablaEstadoStock } from '../../componentes/inventario/TablaEstadoStock'
import { Etiqueta } from '../../componentes/interfaz/Etiqueta'
import { Boton } from '../../componentes/interfaz/Boton'
import { Campo } from '../../componentes/interfaz/Campo'
import { Paginacion } from '../../componentes/interfaz/Paginacion'
import {
  EstadoVacio,
  EstadoError,
  AlertaEnLinea,
  EstadoCarga,
} from '../../componentes/interfaz/Estados'
import { useTituloDocumento } from '../../hooks/useTituloDocumento'
import { servicioVelas, servicioInventario, servicioVendedoras, aErrorServicio } from '../../servicios'
import {
  ETIQUETAS_MOVIMIENTO_STOCK,
  TIPOS_MOVIMIENTO_STOCK,
  type VelaDTO,
  type Paginado,
  type NivelStock,
  type MovimientoStockDTO,
  type TipoMovimientoStock,
  type EstadoStockDTO,
  type UsuarioDTO,
} from '../../tipos'
import { formatearFechaHora } from '../../utilidades/formato'
import { rangoDiaLaPazDesdeClave } from '../../utilidades/fechas'
import { aEntero } from '../../utilidades/validacion'
import { combinarClases } from '../../utilidades/varios'

const TAMANO_PAGINA_ESTADO = 10
const TAMANO_PAGINA_MOVIMIENTOS = 10

type FiltroTipoMovimiento = '' | TipoMovimientoStock

export function PaginaInventario() {
  useTituloDocumento('Inventario')

  // Existencias
  const [busquedaEstado, establecerBusquedaEstado] = useState('')
  const [estadoStockFiltro, establecerEstadoStockFiltro] = useState<NivelStock | ''>('')
  const [paginaEstado, establecerPaginaEstado] = useState(1)
  const [estado, establecerEstado] = useState<Paginado<EstadoStockDTO> | null>(null)
  const [cargandoEstado, establecerCargandoEstado] = useState(true)
  const [errorEstado, establecerErrorEstado] = useState<string | null>(null)
  const [recargaEstado, establecerRecargaEstado] = useState(0)

  // Formulario de movimiento
  const [velas, establecerVelas] = useState<VelaDTO[]>([])
  const [idVela, establecerIdVela] = useState('')
  const [tipoMovimiento, establecerTipoMovimiento] = useState<'entrada' | 'salida' | 'ajuste'>('entrada')
  const [direccion, establecerDireccion] = useState<'sumar' | 'restar'>('sumar')
  const [cantidad, establecerCantidad] = useState('1')
  const [motivo, establecerMotivo] = useState('')
  const [nota, establecerNota] = useState('')
  const [errorFormulario, establecerErrorFormulario] = useState<string | null>(null)
  const [guardando, establecerGuardando] = useState(false)

  // Historial
  const [idVelaHistorial, establecerIdVelaHistorial] = useState('')
  const [tipoHistorial, establecerTipoHistorial] = useState<FiltroTipoMovimiento>('')
  const [usuarioHistorial, establecerUsuarioHistorial] = useState('')
  const [desdeHistorial, establecerDesdeHistorial] = useState('')
  const [hastaHistorial, establecerHastaHistorial] = useState('')
  const [paginaHistorial, establecerPaginaHistorial] = useState(1)
  const [historial, establecerHistorial] = useState<Paginado<MovimientoStockDTO> | null>(null)
  const [cargandoHistorial, establecerCargandoHistorial] = useState(true)
  const [errorHistorial, establecerErrorHistorial] = useState<string | null>(null)
  const [recargaHistorial, establecerRecargaHistorial] = useState(0)
  const [usuarios, establecerUsuarios] = useState<UsuarioDTO[]>([])

  const [exito, establecerExito] = useState<string | null>(null)
  const [errorAccion, establecerErrorAccion] = useState<string | null>(null)

  useEffect(() => {
    let activo = true
    establecerCargandoEstado(true)
    establecerErrorEstado(null)
    servicioInventario
      .obtenerEstadoStock({
        search: busquedaEstado.trim() || undefined,
        state: estadoStockFiltro || undefined,
        page: paginaEstado,
        pageSize: TAMANO_PAGINA_ESTADO,
        includeDeleted: true,
      })
      .then((resultado) => {
        if (!activo) return
        establecerEstado(resultado)
        establecerCargandoEstado(false)
      })
      .catch((causa) => {
        if (!activo) return
        establecerErrorEstado(aErrorServicio(causa).message)
        establecerCargandoEstado(false)
      })
    return () => {
      activo = false
    }
  }, [busquedaEstado, estadoStockFiltro, paginaEstado, recargaEstado])

  useEffect(() => {
    let activo = true
    servicioVelas
      .listar({ pageSize: 100, sort: 'name-asc' })
      .then((resultado) => {
        if (!activo) return
        establecerVelas(resultado.items)
      })
      .catch(() => {
        if (activo) establecerVelas([])
      })
    servicioVendedoras
      .listar({ pageSize: 100 })
      .then((resultado) => {
        if (activo) establecerUsuarios(resultado.items)
      })
      .catch(() => {
        if (activo) establecerUsuarios([])
      })
    return () => {
      activo = false
    }
  }, [])

  useEffect(() => {
    let activo = true
    establecerCargandoHistorial(true)
    establecerErrorHistorial(null)

    let desdeIso: string | undefined
    let hastaIso: string | undefined
    try {
      if (desdeHistorial) desdeIso = rangoDiaLaPazDesdeClave(desdeHistorial)?.inicio.toISOString()
      if (hastaHistorial) hastaIso = rangoDiaLaPazDesdeClave(hastaHistorial)?.fin.toISOString()
    } catch {
      desdeIso = undefined
      hastaIso = undefined
    }

    const vendedora = usuarios.find((elemento) => elemento.id === usuarioHistorial)

    servicioInventario
      .listarMovimientos({
        candleId: idVelaHistorial || undefined,
        type: tipoHistorial || undefined,
        userId: vendedora?.id,
        from: desdeIso,
        to: hastaIso,
        page: paginaHistorial,
        pageSize: TAMANO_PAGINA_MOVIMIENTOS,
      })
      .then((resultado) => {
        if (!activo) return
        establecerHistorial(resultado)
        establecerCargandoHistorial(false)
      })
      .catch((causa) => {
        if (!activo) return
        establecerErrorHistorial(aErrorServicio(causa).message)
        establecerCargandoHistorial(false)
      })
    return () => {
      activo = false
    }
  }, [idVelaHistorial, tipoHistorial, usuarioHistorial, desdeHistorial, hastaHistorial, paginaHistorial, recargaHistorial, usuarios])

  const cantidadBajas = estado
    ? estado.items.filter((elemento) => elemento.state !== 'normal').length
    : 0

  async function manejarRegistro(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    establecerErrorFormulario(null)
    establecerExito(null)
    establecerErrorAccion(null)

    const procesado = aEntero(cantidad)
    if (!idVela) {
      establecerErrorFormulario('Selecciona la vela que quieres actualizar.')
      return
    }
    if (!Number.isInteger(procesado) || procesado <= 0) {
      establecerErrorFormulario('La cantidad debe ser un entero mayor a 0.')
      return
    }
    if (motivo.trim().length < 3) {
      establecerErrorFormulario('Escribe el motivo del movimiento (mínimo 3 caracteres).')
      return
    }

    establecerGuardando(true)
    try {
      const movimiento = await servicioInventario.registrarMovimiento({
        candleId: idVela,
        type: tipoMovimiento,
        direction: direccion,
        quantity: procesado,
        reason: motivo.trim(),
        note: nota.trim() || undefined,
      })
      establecerExito(
        `Movimiento registrado: ${ETIQUETAS_MOVIMIENTO_STOCK[movimiento.type].toLowerCase()} de ${movimiento.quantity} u. en "${movimiento.candleName}" (${movimiento.previousStock} → ${movimiento.newStock}).`,
      )
      establecerCantidad('1')
      establecerMotivo('')
      establecerNota('')
      establecerRecargaEstado((clave) => clave + 1)
      establecerRecargaHistorial((clave) => clave + 1)
    } catch (causa) {
      establecerErrorFormulario(aErrorServicio(causa).message)
    } finally {
      establecerGuardando(false)
    }
  }

  const tieneFiltrosEstado = busquedaEstado !== '' || estadoStockFiltro !== ''
  const tieneFiltrosHistorial =
    tipoHistorial !== '' ||
    usuarioHistorial !== '' ||
    desdeHistorial !== '' ||
    hastaHistorial !== '' ||
    idVelaHistorial !== ''

  return (
    <div className="staff-page">
      <header className="page-heading">
        <div>
          <p className="eyebrow">Control de stock</p>
          <h1>Inventario</h1>
          <p className="page-heading__lead">
            Consulta existencias contra el stock mínimo, registra entradas y salidas y revisa
            el historial de movimientos. Toda variación de stock pasa por este módulo.
          </p>
        </div>
      </header>

      {exito ? <AlertaEnLinea tono="success">{exito}</AlertaEnLinea> : null}
      {errorAccion ? <AlertaEnLinea tono="error">{errorAccion}</AlertaEnLinea> : null}

      <section className="panel" aria-labelledby="stock-status-title">
        <div className="panel__header panel__header--filters">
          <div>
            <h2 id="stock-status-title">Existencias</h2>
            <p>Alerta visual cuando el stock llega al mínimo de cada vela.</p>
          </div>
          <div className="catalog-admin-filters">
            <Campo etiqueta="Buscar" htmlFor="inventory-search">
              <div className="search-input">
                <Search size={16} aria-hidden="true" />
                <input
                  id="inventory-search"
                  type="search"
                  className="input"
                  placeholder="Nombre de la vela…"
                  value={busquedaEstado}
                  onChange={(evento) => {
                    establecerBusquedaEstado(evento.target.value)
                    establecerPaginaEstado(1)
                  }}
                />
              </div>
            </Campo>
            <Campo etiqueta="Estado" htmlFor="inventory-state">
              <select
                id="inventory-state"
                className="select"
                value={estadoStockFiltro}
                onChange={(evento) => {
                  establecerEstadoStockFiltro(evento.target.value as NivelStock | '')
                  establecerPaginaEstado(1)
                }}
              >
                <option value="">Todos</option>
                <option value="normal">Normal</option>
                <option value="bajo">Stock bajo</option>
                <option value="agotado">Agotado</option>
              </select>
            </Campo>
            {tieneFiltrosEstado ? (
              <Boton
                variante="ghost"
                tamano="sm"
                icono={<X size={14} />}
                onClick={() => {
                  establecerBusquedaEstado('')
                  establecerEstadoStockFiltro('')
                  establecerPaginaEstado(1)
                }}
              >
                Limpiar
              </Boton>
            ) : null}
          </div>
        </div>

        {cantidadBajas > 0 ? (
          <AlertaEnLinea tono="warning">
            <AlertTriangle size={14} aria-hidden="true" /> {cantidadBajas}{' '}
            {cantidadBajas === 1 ? 'vela está' : 'velas están'} en stock bajo o agotado. Revisa la
            lista y registra una entrada de producción si es necesario.
          </AlertaEnLinea>
        ) : null}

        {cargandoEstado && !estado ? <EstadoCarga etiqueta="Cargando existencias…" /> : null}

        {!cargandoEstado && errorEstado ? (
          <EstadoError mensaje={errorEstado} alReintentar={() => establecerRecargaEstado((clave) => clave + 1)} />
        ) : null}

        {!cargandoEstado && !errorEstado && estado && estado.items.length === 0 ? (
          <EstadoVacio
            titulo="No hay velas con esos filtros"
            descripcion="Prueba con otra búsqueda o limpia los filtros."
          />
        ) : null}

        {!cargandoEstado && !errorEstado && estado && estado.items.length > 0 ? (
          <>
            <TablaEstadoStock elementos={estado.items} mostrarPublicacion />
            <Paginacion
              pagina={estado.page}
              tamanoPagina={estado.pageSize}
              total={estado.total}
              totalPaginas={estado.totalPages}
              alCambiarPagina={establecerPaginaEstado}
              etiquetaElemento="velas"
            />
          </>
        ) : null}
      </section>

      <section className="panel" aria-labelledby="movement-form-title">
        <div className="panel__header">
          <div>
            <h2 id="movement-form-title">Registrar movimiento</h2>
            <p>Entrada de producción, salida manual o ajuste de conteo.</p>
          </div>
        </div>

        <form className="form-grid" onSubmit={manejarRegistro} noValidate>
          <Campo etiqueta="Vela" htmlFor="movement-candle" required className="form-grid__full">
            <select
              id="movement-candle"
              className="select"
              value={idVela}
              onChange={(evento) => establecerIdVela(evento.target.value)}
            >
              <option value="">Selecciona una vela…</option>
              {velas.map((vela) => (
                <option key={vela.id} value={vela.id}>
                  {vela.name} · stock {vela.stock} u.
                </option>
              ))}
            </select>
          </Campo>

          <Campo etiqueta="Tipo de movimiento" htmlFor="movement-type" required>
            <select
              id="movement-type"
              className="select"
              value={tipoMovimiento}
              onChange={(evento) =>
                establecerTipoMovimiento(evento.target.value as 'entrada' | 'salida' | 'ajuste')
              }
            >
              <option value="entrada">Entrada (producción / reposición)</option>
              <option value="salida">Salida (merma / regalo / ajuste)</option>
              <option value="ajuste">Ajuste de conteo</option>
            </select>
          </Campo>

          <Campo
            etiqueta={tipoMovimiento === 'ajuste' ? 'Dirección' : 'Cantidad'}
            htmlFor="movement-quantity"
            required
          >
            {tipoMovimiento === 'ajuste' ? (
              <div className="segmented" role="group" aria-label="Dirección del ajuste">
                <button
                  type="button"
                  className={combinarClases('segmented__button', direccion === 'sumar' && 'is-active')}
                  onClick={() => establecerDireccion('sumar')}
                  aria-pressed={direccion === 'sumar'}
                >
                  <ArrowUpRight size={15} aria-hidden="true" /> Sumar
                </button>
                <button
                  type="button"
                  className={combinarClases('segmented__button', direccion === 'restar' && 'is-active')}
                  onClick={() => establecerDireccion('restar')}
                  aria-pressed={direccion === 'restar'}
                >
                  <ArrowDownLeft size={15} aria-hidden="true" /> Restar
                </button>
              </div>
            ) : (
              <input
                id="movement-quantity"
                className="input"
                type="number"
                min="1"
                step="1"
                inputMode="numeric"
                value={cantidad}
                onChange={(evento) => establecerCantidad(evento.target.value)}
              />
            )}
          </Campo>

          {tipoMovimiento === 'ajuste' ? (
            <Campo etiqueta="Cantidad" htmlFor="movement-adjust-quantity" required>
              <input
                id="movement-adjust-quantity"
                className="input"
                type="number"
                min="1"
                step="1"
                inputMode="numeric"
                value={cantidad}
                onChange={(evento) => establecerCantidad(evento.target.value)}
              />
            </Campo>
          ) : null}

          <Campo
            etiqueta="Motivo"
            htmlFor="movement-reason"
            required
            pista="Ej. producción de taller, merma, regalo, corrección de conteo."
            className="form-grid__full"
          >
            <input
              id="movement-reason"
              className="input"
              type="text"
              value={motivo}
              onChange={(evento) => establecerMotivo(evento.target.value)}
              placeholder="Producción de taller"
            />
          </Campo>

          <Campo etiqueta="Nota (opcional)" htmlFor="movement-note" className="form-grid__full">
            <textarea
              id="movement-note"
              className="textarea"
              rows={2}
              maxLength={300}
              value={nota}
              onChange={(evento) => establecerNota(evento.target.value)}
              placeholder="Detalle adicional del movimiento…"
            />
          </Campo>

          {errorFormulario ? (
            <div className="form-grid__full">
              <AlertaEnLinea tono="error">{errorFormulario}</AlertaEnLinea>
            </div>
          ) : null}

          <div className="form-grid__full">
            <Boton
              type="submit"
              variante="primary"
              cargando={guardando}
              icono={<PackagePlus size={16} />}
            >
              Registrar movimiento
            </Boton>
          </div>
        </form>
      </section>

      <section className="panel" aria-labelledby="movement-history-title">
        <div className="panel__header panel__header--filters">
          <div>
            <h2 id="movement-history-title">
              <History size={17} aria-hidden="true" /> Historial de movimientos
            </h2>
            <p>Ventas, anulaciones, entradas, salidas y ajustes de las velas.</p>
          </div>
          <div className="catalog-admin-filters">
            <Campo etiqueta="Vela" htmlFor="history-candle">
              <select
                id="history-candle"
                className="select"
                value={idVelaHistorial}
                onChange={(evento) => {
                  establecerIdVelaHistorial(evento.target.value)
                  establecerPaginaHistorial(1)
                }}
              >
                <option value="">Todas</option>
                {velas.map((vela) => (
                  <option key={vela.id} value={vela.id}>
                    {vela.name}
                  </option>
                ))}
              </select>
            </Campo>
            <Campo etiqueta="Tipo" htmlFor="history-type">
              <select
                id="history-type"
                className="select"
                value={tipoHistorial}
                onChange={(evento) => {
                  establecerTipoHistorial(evento.target.value as FiltroTipoMovimiento)
                  establecerPaginaHistorial(1)
                }}
              >
                <option value="">Todos</option>
                {TIPOS_MOVIMIENTO_STOCK.map((tipo) => (
                  <option key={tipo} value={tipo}>
                    {ETIQUETAS_MOVIMIENTO_STOCK[tipo]}
                  </option>
                ))}
              </select>
            </Campo>
            <Campo etiqueta="Usuario" htmlFor="history-user">
              <select
                id="history-user"
                className="select"
                value={usuarioHistorial}
                onChange={(evento) => {
                  establecerUsuarioHistorial(evento.target.value)
                  establecerPaginaHistorial(1)
                }}
              >
                <option value="">Todos</option>
                {usuarios.map((elemento) => (
                  <option key={elemento.id} value={elemento.id}>
                    {elemento.fullName}
                  </option>
                ))}
              </select>
            </Campo>
            <Campo etiqueta="Desde" htmlFor="history-from">
              <input
                id="history-from"
                className="input"
                type="date"
                value={desdeHistorial}
                onChange={(evento) => {
                  establecerDesdeHistorial(evento.target.value)
                  establecerPaginaHistorial(1)
                }}
              />
            </Campo>
            <Campo etiqueta="Hasta" htmlFor="history-to">
              <input
                id="history-to"
                className="input"
                type="date"
                value={hastaHistorial}
                onChange={(evento) => {
                  establecerHastaHistorial(evento.target.value)
                  establecerPaginaHistorial(1)
                }}
              />
            </Campo>
            {tieneFiltrosHistorial ? (
              <Boton
                variante="ghost"
                tamano="sm"
                icono={<X size={14} />}
                onClick={() => {
                  establecerTipoHistorial('')
                  establecerUsuarioHistorial('')
                  establecerDesdeHistorial('')
                  establecerHastaHistorial('')
                  establecerIdVelaHistorial('')
                  establecerPaginaHistorial(1)
                  establecerRecargaHistorial((clave) => clave + 1)
                }}
              >
                Limpiar
              </Boton>
            ) : null}
          </div>
        </div>

        {cargandoHistorial && !historial ? <EstadoCarga etiqueta="Cargando movimientos…" /> : null}

        {!cargandoHistorial && errorHistorial ? (
          <EstadoError mensaje={errorHistorial} alReintentar={() => establecerRecargaHistorial((clave) => clave + 1)} />
        ) : null}

        {!cargandoHistorial && !errorHistorial && historial && historial.items.length === 0 ? (
          <EstadoVacio
            titulo="Sin movimientos registrados"
            descripcion="Las ventas y los ajustes de stock aparecerán aquí."
          />
        ) : null}

        {!cargandoHistorial && !errorHistorial && historial && historial.items.length > 0 ? (
          <>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">Fecha y hora</th>
                    <th scope="col">Vela</th>
                    <th scope="col">Tipo</th>
                    <th scope="col">Cantidad</th>
                    <th scope="col">Stock</th>
                    <th scope="col">Motivo</th>
                    <th scope="col">Usuario</th>
                  </tr>
                </thead>
                <tbody>
                  {historial.items.map((movimiento) => (
                    <tr key={movimiento.id}>
                      <td>{formatearFechaHora(movimiento.createdAt)}</td>
                      <td>
                        <strong>{movimiento.candleName}</strong>
                      </td>
                      <td>
                        <Etiqueta
                          tono={
                            movimiento.type === 'entrada' || movimiento.type === 'anulacion'
                              ? 'success'
                              : movimiento.type === 'venta'
                                ? 'neutral'
                                : 'warning'
                          }
                        >
                          {ETIQUETAS_MOVIMIENTO_STOCK[movimiento.type]}
                        </Etiqueta>
                      </td>
                      <td className="table-number">
                        {movimiento.delta > 0 ? '+' : ''}
                        {movimiento.delta} u.
                      </td>
                      <td className="table-number">
                        {movimiento.previousStock} → {movimiento.newStock}
                      </td>
                      <td>
                        {movimiento.reason}
                        {movimiento.note ? (
                          <span className="table-subtext">{movimiento.note}</span>
                        ) : null}
                      </td>
                      <td>{movimiento.userName ?? 'Sistema'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Paginacion
              pagina={historial.page}
              tamanoPagina={historial.pageSize}
              total={historial.total}
              totalPaginas={historial.totalPages}
              alCambiarPagina={establecerPaginaHistorial}
              etiquetaElemento="movimientos"
            />
          </>
        ) : null}
      </section>
    </div>
  )
}
