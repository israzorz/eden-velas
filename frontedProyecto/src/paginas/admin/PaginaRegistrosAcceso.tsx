import { Search, ShieldCheck, X } from 'lucide-react'
import { useEffect, useState } from 'react'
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
import { servicioRegistrosAcceso, aErrorServicio } from '../../servicios'
import {
  ETIQUETAS_EVENTO_ACCESO,
  TIPOS_EVENTO_ACCESO,
  type TipoEventoAcceso,
  type RegistroAccesoDTO,
  type Paginado,
} from '../../tipos'
import { formatearFechaHora } from '../../utilidades/formato'
import { rangoDiaLaPazDesdeClave } from '../../utilidades/fechas'

const TAMANO_PAGINA = 20

const TONOS_EVENTO: Record<
  TipoEventoAcceso,
  'success' | 'danger' | 'warning' | 'neutral' | 'accent'
> = {
  login_exitoso: 'success',
  login_fallido: 'danger',
  logout: 'neutral',
  bloqueo: 'warning',
  recuperacion: 'accent',
  registro: 'accent',
}

export function PaginaRegistrosAcceso() {
  useTituloDocumento('Registro de accesos')
  const [nombreUsuario, establecerNombreUsuario] = useState('')
  const [evento, establecerEvento] = useState<TipoEventoAcceso | ''>('')
  const [desde, establecerDesde] = useState('')
  const [hasta, establecerHasta] = useState('')
  const [pagina, establecerPagina] = useState(1)
  const [resultado, establecerResultado] = useState<Paginado<RegistroAccesoDTO> | null>(null)
  const [cargando, establecerCargando] = useState(true)
  const [error, establecerError] = useState<string | null>(null)
  const [claveRecarga, establecerClaveRecarga] = useState(0)

  useEffect(() => {
    let activo = true
    establecerCargando(true)
    establecerError(null)

    let desdeIso: string | undefined
    let hastaIso: string | undefined
    if (desde) desdeIso = rangoDiaLaPazDesdeClave(desde)?.inicio.toISOString()
    if (hasta) hastaIso = rangoDiaLaPazDesdeClave(hasta)?.fin.toISOString()

    servicioRegistrosAcceso
      .listar({
        username: nombreUsuario.trim() || undefined,
        event: evento || undefined,
        from: desdeIso,
        to: hastaIso,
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
  }, [nombreUsuario, evento, desde, hasta, pagina, claveRecarga])

  const tieneFiltros = nombreUsuario !== '' || evento !== '' || desde !== '' || hasta !== ''

  function limpiarFiltros() {
    establecerNombreUsuario('')
    establecerEvento('')
    establecerDesde('')
    establecerHasta('')
    establecerPagina(1)
    establecerClaveRecarga((clave) => clave + 1)
  }

  return (
    <div className="staff-page">
      <header className="page-heading">
        <div>
          <p className="eyebrow">Seguridad</p>
          <h1>Registro de accesos</h1>
          <p className="page-heading__lead">
            Quién entró, quién falló, quién fue bloqueado y quién recuperó su clave. Solo la
            dueña puede ver esta información.
          </p>
        </div>
      </header>

      <AlertaEnLinea tono="info">
        <ShieldCheck size={14} aria-hidden="true" /> La IP, el navegador y la hora de cada acceso
        los capturará el backend cuando se conecte el servidor.
      </AlertaEnLinea>

      <section className="panel" aria-labelledby="access-logs-title">
        <div className="panel__header panel__header--filters">
          <div>
            <h2 id="access-logs-title">Historial de accesos</h2>
            <p>Los últimos días de actividad de las cuentas.</p>
          </div>
          <div className="catalog-admin-filters">
            <Campo etiqueta="Usuario" htmlFor="access-username">
              <div className="search-input">
                <Search size={16} aria-hidden="true" />
                <input
                  id="access-username"
                  type="search"
                  className="input"
                  placeholder="Usuario…"
                  value={nombreUsuario}
                  onChange={(evento) => {
                    establecerNombreUsuario(evento.target.value)
                    establecerPagina(1)
                  }}
                />
              </div>
            </Campo>
            <Campo etiqueta="Evento" htmlFor="access-event">
              <select
                id="access-event"
                className="select"
                value={evento}
                onChange={(evento) => {
                  establecerEvento(evento.target.value as TipoEventoAcceso | '')
                  establecerPagina(1)
                }}
              >
                <option value="">Todos</option>
                {TIPOS_EVENTO_ACCESO.map((tipo) => (
                  <option key={tipo} value={tipo}>
                    {ETIQUETAS_EVENTO_ACCESO[tipo]}
                  </option>
                ))}
              </select>
            </Campo>
            <Campo etiqueta="Desde" htmlFor="access-from">
              <input
                id="access-from"
                className="input"
                type="date"
                value={desde}
                onChange={(evento) => {
                  establecerDesde(evento.target.value)
                  establecerPagina(1)
                }}
              />
            </Campo>
            <Campo etiqueta="Hasta" htmlFor="access-to">
              <input
                id="access-to"
                className="input"
                type="date"
                value={hasta}
                onChange={(evento) => {
                  establecerHasta(evento.target.value)
                  establecerPagina(1)
                }}
              />
            </Campo>
            {tieneFiltros ? (
              <Boton variante="ghost" tamano="sm" icono={<X size={14} />} onClick={limpiarFiltros}>
                Limpiar
              </Boton>
            ) : null}
          </div>
        </div>

        {cargando && !resultado ? <EstadoCarga etiqueta="Cargando accesos…" /> : null}

        {!cargando && error ? (
          <EstadoError mensaje={error} alReintentar={() => establecerClaveRecarga((clave) => clave + 1)} />
        ) : null}

        {!cargando && !error && resultado && resultado.items.length === 0 ? (
          <EstadoVacio
            titulo="No hay accesos con esos filtros"
            descripcion="Prueba con otro usuario, evento o rango de fechas."
            icono={<ShieldCheck size={22} />}
          />
        ) : null}

        {!cargando && !error && resultado && resultado.items.length > 0 ? (
          <>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">Fecha y hora</th>
                    <th scope="col">Usuario</th>
                    <th scope="col">Evento</th>
                    <th scope="col">Navegador</th>
                    <th scope="col">Sistema</th>
                    <th scope="col">IP</th>
                  </tr>
                </thead>
                <tbody>
                  {resultado.items.map((registro) => (
                    <tr key={registro.id}>
                      <td>{formatearFechaHora(registro.createdAt)}</td>
                      <td>
                        <code className="inline-code">@{registro.username}</code>
                      </td>
                      <td>
                        <Etiqueta tono={TONOS_EVENTO[registro.event]}>
                          {ETIQUETAS_EVENTO_ACCESO[registro.event]}
                        </Etiqueta>
                      </td>
                      <td>{registro.browser}</td>
                      <td>{registro.os}</td>
                      <td>
                        <span className="table-subtext">{registro.ip}</span>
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
              etiquetaElemento="registros"
            />
          </>
        ) : null}
      </section>
    </div>
  )
}
