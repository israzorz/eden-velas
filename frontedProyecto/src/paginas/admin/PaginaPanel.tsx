import {
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  Flame,
  Package,
  ReceiptText,
  ShieldCheck,
  ShoppingBag,
  TrendingUp,
  Users,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { IlustracionVela } from '../../componentes/catalogo/IlustracionVela'
import { Etiqueta } from '../../componentes/interfaz/Etiqueta'
import { EstadoVacio, EstadoError, EstadoCarga } from '../../componentes/interfaz/Estados'
import { TarjetaEstadistica } from '../../componentes/interfaz/TarjetaEstadistica'
import { useAutenticacion } from '../../hooks/useAutenticacion'
import { useTituloDocumento } from '../../hooks/useTituloDocumento'
import { servicioReportes, aErrorServicio } from '../../servicios'
import type { PanelDTO } from '../../tipos'
import { formatearMoneda, formatearFechaCorta, formatearHora } from '../../utilidades/formato'
import { obtenerPartesLaPaz } from '../../utilidades/fechas'

function saludo(): string {
  const { hora } = obtenerPartesLaPaz(new Date())
  if (hora < 12) return 'Buenos días'
  if (hora < 19) return 'Buenas tardes'
  return 'Buenas noches'
}

export function PaginaPanel() {
  useTituloDocumento('Dashboard')
  const { usuario } = useAutenticacion()
  const [panel, establecerPanel] = useState<PanelDTO | null>(null)
  const [cargando, establecerCargando] = useState(true)
  const [error, establecerError] = useState<string | null>(null)
  const [claveRecarga, establecerClaveRecarga] = useState(0)

  useEffect(() => {
    let activo = true
    establecerCargando(true)
    establecerError(null)
    servicioReportes
      .obtenerPanel()
      .then((resultado) => {
        if (!activo) return
        establecerPanel(resultado)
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
  }, [claveRecarga])

  const primerNombre = usuario?.fullName.split(' ')[0] ?? 'dueña'

  return (
    <div className="staff-page">
      <header className="page-heading">
        <div>
          <p className="eyebrow">Dueña · administración</p>
          <h1>
            {saludo()}, {primerNombre}
          </h1>
          <p className="page-heading__lead">
            Este es el pulso de Edén hoy: ventas, stock y movimiento del equipo.
          </p>
        </div>
        <div className="page-heading__actions">
          <Link to="/vendedora/registrar-venta" className="btn btn--primary">
            <ShoppingBag size={15} aria-hidden="true" /> Registrar venta
          </Link>
          <Link to="/admin/reportes" className="btn btn--outline">
            <BarChart3 size={15} aria-hidden="true" /> Ver reportes
          </Link>
        </div>
      </header>

      {cargando && !panel ? <EstadoCarga etiqueta="Armando el resumen del día…" /> : null}

      {!cargando && error ? (
        <EstadoError mensaje={error} alReintentar={() => establecerClaveRecarga((clave) => clave + 1)} />
      ) : null}

      {!error && panel ? (
        <>
          <div className="summary-grid">
            <TarjetaEstadistica
              etiqueta="Ventas de hoy"
              valor={formatearMoneda(panel.today.totalSold)}
              pista={`${panel.today.salesCount} ventas · ${panel.today.candlesSold} velas`}
              icono={<TrendingUp size={18} />}
              tono="brown"
            />
            <TarjetaEstadistica
              etiqueta="Ventas del mes"
              valor={formatearMoneda(panel.month.totalSold)}
              pista={`${panel.month.salesCount} ventas · ticket ${formatearMoneda(panel.month.averageTicket)}`}
              icono={<ReceiptText size={18} />}
            />
            <TarjetaEstadistica
              etiqueta="Stock bajo"
              valor={panel.lowStock.length}
              pista="Velas con 6 unidades o menos"
              icono={<AlertTriangle size={18} />}
              tono={panel.lowStock.length > 0 ? 'accent' : 'cream'}
            />
            <TarjetaEstadistica
              etiqueta="Velas activas"
              valor={`${panel.activeCandles} / ${panel.totalCandles}`}
              pista="En el catálogo público"
              icono={<Flame size={18} />}
            />
          </div>

          <div className="dashboard-grid">
            <section className="panel panel--wide" aria-labelledby="recent-sales-title">
              <div className="panel__header">
                <div>
                  <h2 id="recent-sales-title">Últimas ventas</h2>
                  <p>Movimiento reciente en la feria y el taller.</p>
                </div>
                <Link to="/admin/ventas" className="text-link">
                  Ver historial <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
              </div>

              {panel.recentSales.length === 0 ? (
                <EstadoVacio
                  titulo="Aún no hay ventas registradas"
                  descripcion="Cuando el equipo registre la primera venta, aparecerá aquí."
                />
              ) : (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th scope="col">Venta</th>
                        <th scope="col">Fecha y hora</th>
                        <th scope="col">Vendedora</th>
                        <th scope="col">Total</th>
                        <th scope="col">Estado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {panel.recentSales.map((venta) => (
                        <tr key={venta.id}>
                          <td>
                            <strong>{venta.code}</strong>
                            <span className="table-subtext">
                              {venta.items.reduce((suma, elemento) => suma + elemento.quantity, 0)} velas
                            </span>
                          </td>
                          <td>
                            {formatearFechaCorta(venta.createdAt)}
                            <span className="table-subtext">{formatearHora(venta.createdAt)}</span>
                          </td>
                          <td>{venta.sellerName}</td>
                          <td className="table-number">{formatearMoneda(venta.total)}</td>
                          <td>
                            <Etiqueta tono={venta.status === 'completed' ? 'success' : 'danger'}>
                              {venta.status === 'completed' ? 'Completada' : 'Anulada'}
                            </Etiqueta>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className="panel" aria-labelledby="low-stock-title">
              <div className="panel__header">
                <div>
                  <h2 id="low-stock-title">Stock bajo</h2>
                  <p>Para reponer antes de la próxima feria.</p>
                </div>
                <Link to="/admin/velas" className="text-link">
                  Inventario <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
              </div>

              {panel.lowStock.length === 0 ? (
                <EstadoVacio
                  titulo="Todo el inventario está en orden"
                  descripcion="Ninguna vela activa tiene 6 unidades o menos."
                />
              ) : (
                <ul className="low-stock-list">
                  {panel.lowStock.map((vela) => (
                    <li key={vela.id} className="low-stock-item">
                      <span
                        className="low-stock-item__thumb"
                        style={{ background: `${vela.color}40` }}
                      >
                        {vela.imageUrl ? (
                          <img
                            className="table-thumb__img"
                            src={vela.imageUrl}
                            alt=""
                            width={40}
                            height={40}
                          />
                        ) : (
                          <IlustracionVela
                            ilustracion={vela.illustration}
                            color={vela.color}
                          />
                        )}
                      </span>
                      <div className="low-stock-item__info">
                        <strong>{vela.name}</strong>
                        <span>
                          {vela.category} · mínimo {vela.minStock}
                        </span>
                      </div>
                      <Etiqueta tono={vela.stock === 0 ? 'danger' : 'warning'}>
                        {vela.stock} u.
                      </Etiqueta>
                    </li>
                  ))}
                </ul>
              )}
              <p className="panel__hint">
                El detalle completo (entradas, salidas y ajustes) está en{' '}
                <Link to="/admin/inventario" className="text-link">
                  Inventario
                </Link>
                .
              </p>
            </section>

            <section className="panel" aria-labelledby="today-sellers-title">
              <div className="panel__header">
                <div>
                  <h2 id="today-sellers-title">Ventas por vendedora hoy</h2>
                  <p>Quién está moviendo el stock en la jornada.</p>
                </div>
                <Link to="/admin/vendedoras" className="text-link">
                  Equipo <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
              </div>

              {panel.todayBySeller.length === 0 ? (
                <EstadoVacio
                  titulo="Sin ventas del equipo hoy"
                  descripcion="El resumen aparecerá cuando se registre la primera venta."
                  icono={<Users size={22} />}
                />
              ) : (
                <ul className="seller-bars">
                  {panel.todayBySeller.map((vendedora) => {
                    const maximo = Math.max(
                      ...panel.todayBySeller.map((elemento) => elemento.total),
                      1,
                    )
                    return (
                      <li key={vendedora.sellerId} className="seller-bar">
                        <div className="seller-bar__row">
                          <strong>{vendedora.sellerName}</strong>
                          <span>{formatearMoneda(vendedora.total)}</span>
                        </div>
                        <div className="seller-bar__track">
                          <span
                            className="seller-bar__fill"
                            style={{ width: `${Math.max(6, (vendedora.total / maximo) * 100)}%` }}
                          />
                        </div>
                        <p>
                          {vendedora.salesCount} ventas · {vendedora.quantity} velas
                        </p>
                      </li>
                    )
                  })}
                </ul>
              )}
            </section>

            <section className="panel panel--muted" aria-labelledby="quick-actions-title">
              <div className="panel__header">
                <div>
                  <h2 id="quick-actions-title">Accesos rápidos</h2>
                  <p>Lo que más se usa en el día a día.</p>
                </div>
              </div>
              <div className="quick-actions">
                <Link to="/admin/velas" className="quick-action">
                  <Flame size={18} aria-hidden="true" />
                  <span>
                    <strong>Velas e inventario</strong>
                    Crear, editar y ajustar stock
                  </span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
                <Link to="/admin/vendedoras" className="quick-action">
                  <Users size={18} aria-hidden="true" />
                  <span>
                    <strong>Vendedoras</strong>
                    Altas, bajas y accesos
                  </span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
                <Link to="/admin/reportes" className="quick-action">
                  <BarChart3 size={18} aria-hidden="true" />
                  <span>
                    <strong>Reportes</strong>
                    Ventas, categorías y horas pico
                  </span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
                <Link to="/admin/inventario" className="quick-action">
                  <Package size={18} aria-hidden="true" />
                  <span>
                    <strong>Inventario</strong>
                    Stock y ajustes
                  </span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
                <Link to="/admin/accesos" className="quick-action">
                  <ShieldCheck size={18} aria-hidden="true" />
                  <span>
                    <strong>Accesos</strong>
                    Historial de logins
                  </span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </section>
          </div>
        </>
      ) : null}
    </div>
  )
}
