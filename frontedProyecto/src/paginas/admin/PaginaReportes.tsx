import {
  ArrowUpRight,
  BarChart3,
  Minus,
  RefreshCw,
  TrendingDown,
  TrendingUp,
  Download,
} from 'lucide-react'
import { useEffect, useId, useState } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Link } from 'react-router-dom'
import { IlustracionVela } from '../../componentes/catalogo/IlustracionVela'
import { Etiqueta } from '../../componentes/interfaz/Etiqueta'
import { Boton } from '../../componentes/interfaz/Boton'
import { Campo } from '../../componentes/interfaz/Campo'
import {
  EstadoVacio,
  EstadoError,
  AlertaEnLinea,
  EstadoCarga,
} from '../../componentes/interfaz/Estados'
import { TarjetaEstadistica } from '../../componentes/interfaz/TarjetaEstadistica'
import { useTituloDocumento } from '../../hooks/useTituloDocumento'
import { servicioReportes, aErrorServicio } from '../../servicios'
import type { ReporteDTO, TipoRangoReporte } from '../../tipos'
import { formatearDineroEje, formatearMoneda, formatearFechaHora, formatearCambioPorcentual } from '../../utilidades/formato'
import { claveFechaHoy } from '../../utilidades/fechas'
import { combinarClases } from '../../utilidades/varios'

const OPCIONES_RANGO: Array<{ valor: TipoRangoReporte; etiqueta: string }> = [
  { valor: 'day', etiqueta: 'Diario' },
  { valor: 'month', etiqueta: 'Mensual' },
  { valor: 'custom', etiqueta: 'Personalizado' },
]

const COLORES_CATEGORIA: Record<string, string> = {
  Relajante: '#a88bc4',
  Amaderado: '#b08a6a',
  Energizante: '#8fbf9f',
  Romántico: '#d99aae',
  Floral: '#e0c98f',
  Cítrico: '#e3ad7e',
}

function primerDiaDelMesActual(): string {
  return `${claveFechaHoy().slice(0, 8)}01`
}

function InsigniaComparacion({ valor }: { valor: number | null }) {
  if (valor === null) {
    return <Etiqueta tono="neutral">Sin periodo previo</Etiqueta>
  }
  if (valor > 0) {
    return (
      <Etiqueta tono="success">
        <TrendingUp size={13} aria-hidden="true" /> {formatearCambioPorcentual(valor)}
      </Etiqueta>
    )
  }
  if (valor < 0) {
    return (
      <Etiqueta tono="danger">
        <TrendingDown size={13} aria-hidden="true" /> {formatearCambioPorcentual(valor)}
      </Etiqueta>
    )
  }
  return (
    <Etiqueta tono="neutral">
      <Minus size={13} aria-hidden="true" /> {formatearCambioPorcentual(valor)}
    </Etiqueta>
  )
}

export function PaginaReportes() {
  useTituloDocumento('Reportes')
  const idDegradado = `sales-gradient-${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const [rango, establecerRango] = useState<TipoRangoReporte>('month')
  const [desdePersonalizado, establecerDesdePersonalizado] = useState(primerDiaDelMesActual)
  const [hastaPersonalizado, establecerHastaPersonalizado] = useState(claveFechaHoy)
  const [reporte, establecerReporte] = useState<ReporteDTO | null>(null)
  const [cargando, establecerCargando] = useState(true)
  const [error, establecerError] = useState<string | null>(null)
  const [errorRango, establecerErrorRango] = useState<string | null>(null)
  const [claveRecarga, establecerClaveRecarga] = useState(0)

  const exportarComoPDF = async () => {
    if (!reporte || cargando || errorRango) return
    establecerCargando(true)
    establecerErrorRango(null)
    try {
      const blob = await servicioReportes.obtenerReportePdf({
        range: rango === 'custom' ? 'custom' : rango,
        from: rango === 'custom' ? desdePersonalizado : undefined,
        to: rango === 'custom' ? hastaPersonalizado : undefined,
      })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `reporte_${reporte.period.label}.pdf`
      link.click()
      window.URL.revokeObjectURL(url)
    } catch (causa) {
      const mensaje = aErrorServicio(causa).message
      establecerError(mensaje)
    } finally {
      establecerCargando(false)
    }
  }

  useEffect(() => {
    if (rango === 'custom') {
      if (!desdePersonalizado || !hastaPersonalizado) {
        establecerErrorRango('Selecciona una fecha inicial y una fecha final.')
        establecerCargando(false)
        return
      }
      if (desdePersonalizado > hastaPersonalizado) {
        establecerErrorRango('La fecha inicial no puede ser posterior a la fecha final.')
        establecerCargando(false)
        return
      }
    }
    establecerErrorRango(null)
    let activo = true
    establecerCargando(true)
    establecerError(null)
    servicioReportes
      .obtenerReporte(
        rango === 'custom'
          ? { range: 'custom', from: desdePersonalizado, to: hastaPersonalizado }
          : { range: rango },
      )
      .then((resultado) => {
        if (!activo) return
        establecerReporte(resultado)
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
  }, [rango, desdePersonalizado, hastaPersonalizado, claveRecarga])

  const tieneVentas = reporte ? reporte.summary.salesCount > 0 : false

  return (
    <div className="staff-page">
      <header className="page-heading">
        <div>
          <p className="eyebrow">Análisis</p>
          <h1>Reportes de ventas</h1>
          <p className="page-heading__lead">
            Mira el total vendido, las horas pico, las velas más pedidas y cómo se compara el
            periodo con el anterior. Todos los montos están en bolivianos (Bs).
          </p>
          {reporte ? (
            <p className="page-heading__meta">
              <BarChart3 size={15} aria-hidden="true" /> {reporte.period.label} · actualizado{' '}
              {formatearFechaHora(reporte.generatedAt)}
            </p>
          ) : null}
        </div>
        <Boton
          variante="outline"
          onClick={() => establecerClaveRecarga((clave) => clave + 1)}
          icono={<RefreshCw size={15} />}
          cargando={cargando}
        >
          Actualizar
        </Boton>
        {reporte && !cargando && errorRango === null && (
          <Boton
            variante="primary"
            onClick={exportarComoPDF}
            icono={<Download size={15} aria-hidden="true" />}
          >
            Exportar PDF
          </Boton>
        )}
      </header>

      <section className="report-toolbar" aria-label="Selector de periodo">
        <div className="segmented" role="group" aria-label="Rango del reporte">
          {OPCIONES_RANGO.map((opcion) => (
            <button
              key={opcion.valor}
              type="button"
              className={combinarClases('segmented__button', rango === opcion.valor && 'is-active')}
              onClick={() => establecerRango(opcion.valor)}
              aria-pressed={rango === opcion.valor}
            >
              {opcion.etiqueta}
            </button>
          ))}
        </div>
        {rango === 'custom' ? (
          <div className="report-toolbar__dates">
            <Campo etiqueta="Desde" htmlFor="report-from">
              <input
                id="report-from"
                className="input"
                type="date"
                value={desdePersonalizado}
                onChange={(evento) => establecerDesdePersonalizado(evento.target.value)}
              />
            </Campo>
            <Campo etiqueta="Hasta" htmlFor="report-to">
              <input
                id="report-to"
                className="input"
                type="date"
                value={hastaPersonalizado}
                onChange={(evento) => establecerHastaPersonalizado(evento.target.value)}
              />
            </Campo>
          </div>
        ) : null}
      </section>

      {errorRango ? <AlertaEnLinea tono="warning">{errorRango}</AlertaEnLinea> : null}

      {cargando && !reporte ? <EstadoCarga etiqueta="Calculando los reportes…" /> : null}
      {cargando && reporte ? (
        <p className="loading-inline" role="status">
          <span className="spinner spinner--sm" aria-hidden="true" /> Actualizando el periodo…
        </p>
      ) : null}

      {!cargando && error ? (
        <EstadoError mensaje={error} alReintentar={() => establecerClaveRecarga((clave) => clave + 1)} />
      ) : null}

      {!error && !errorRango && reporte ? (
        <>
          <div className="summary-grid summary-grid--3">
            <TarjetaEstadistica
              etiqueta="Total vendido"
              valor={formatearMoneda(reporte.summary.totalSold)}
              pista={`${reporte.summary.candlesSold} velas vendidas`}
              icono={<TrendingUp size={18} />}
              tono="brown"
            />
            <TarjetaEstadistica
              etiqueta="Número de ventas"
              valor={reporte.summary.salesCount}
              pista={`Ticket promedio ${formatearMoneda(reporte.summary.averageTicket)}`}
              icono={<BarChart3 size={18} />}
            />
            <TarjetaEstadistica
              etiqueta="Ticket promedio"
              valor={formatearMoneda(reporte.summary.averageTicket)}
              pista="Monto promedio por venta"
              icono={<ArrowUpRight size={18} />}
            />
          </div>

          <section className="panel comparison-panel" aria-labelledby="comparison-title">
            <div className="panel__header">
              <div>
                <h2 id="comparison-title">Comparación con el periodo anterior</h2>
                <p>
                  Periodo anterior: {reporte.previousPeriod.label}. Los porcentajes comparan el
                  mismo tipo de rango inmediatamente anterior.
                </p>
              </div>
            </div>
            <div className="comparison-grid">
              <div className="comparison-item">
                <p className="comparison-item__label">Total vendido</p>
                <div className="comparison-item__values">
                  <strong>{formatearMoneda(reporte.comparison.current.totalSold)}</strong>
                  <span>antes {formatearMoneda(reporte.comparison.previous.totalSold)}</span>
                </div>
                <InsigniaComparacion valor={reporte.comparison.totalSoldPct} />
              </div>
              <div className="comparison-item">
                <p className="comparison-item__label">Número de ventas</p>
                <div className="comparison-item__values">
                  <strong>{reporte.comparison.current.salesCount}</strong>
                  <span>antes {reporte.comparison.previous.salesCount}</span>
                </div>
                <InsigniaComparacion valor={reporte.comparison.salesCountPct} />
              </div>
              <div className="comparison-item">
                <p className="comparison-item__label">Ticket promedio</p>
                <div className="comparison-item__values">
                  <strong>{formatearMoneda(reporte.comparison.current.averageTicket)}</strong>
                  <span>antes {formatearMoneda(reporte.comparison.previous.averageTicket)}</span>
                </div>
                <InsigniaComparacion valor={reporte.comparison.averageTicketPct} />
              </div>
            </div>
          </section>

          {!tieneVentas ? (
            <EstadoVacio
              titulo="No hay ventas en este periodo"
              descripcion="Prueba con otro rango o registra una venta para empezar a ver los gráficos y rankings."
              icono={<BarChart3 size={22} />}
            />
          ) : (
            <div className="reports-grid">
              <section className="panel panel--full" aria-labelledby="sales-by-day-title">
                <div className="panel__header">
                  <div>
                    <h2 id="sales-by-day-title">Ventas por día</h2>
                    <p>Monto vendido en cada jornada del periodo seleccionado.</p>
                  </div>
                </div>
                <div className="chart chart--area">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={reporte.salesByDay} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id={idDegradado} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#b46f52" stopOpacity={0.35} />
                          <stop offset="100%" stopColor="#b46f52" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e4d9c8" vertical={false} />
                      <XAxis
                        dataKey="label"
                        tick={{ fill: '#7c6d5e', fontSize: 11 }}
                        tickLine={false}
                        axisLine={{ stroke: '#e4d9c8' }}
                        interval="preserveStartEnd"
                      />
                      <YAxis
                        tickFormatter={(valor) => formatearDineroEje(Number(valor))}
                        tick={{ fill: '#7c6d5e', fontSize: 11 }}
                        tickLine={false}
                        axisLine={false}
                        width={48}
                      />
                      <Tooltip
                        formatter={(valor) => formatearMoneda(Number(valor))}
                        labelFormatter={(etiqueta) => String(etiqueta)}
                      />
                      <Area
                        type="monotone"
                        dataKey="total"
                        name="Vendido"
                        stroke="#b46f52"
                        strokeWidth={2.2}
                        fill={`url(#${idDegradado})`}
                        activeDot={{ r: 4 }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </section>

              <section className="panel" aria-labelledby="sales-by-hour-title">
                <div className="panel__header">
                  <div>
                    <h2 id="sales-by-hour-title">Ventas por hora</h2>
                    <p>Cantidad de ventas por hora del día (America/La_Paz).</p>
                  </div>
                </div>
                <div className="chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={reporte.salesByHour} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e4d9c8" vertical={false} />
                      <XAxis
                        dataKey="label"
                        tick={{ fill: '#7c6d5e', fontSize: 11 }}
                        tickLine={false}
                        axisLine={{ stroke: '#e4d9c8' }}
                        interval={2}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fill: '#7c6d5e', fontSize: 11 }}
                        tickLine={false}
                        axisLine={false}
                        width={28}
                      />
                      <Tooltip
                        formatter={(valor) => `${Number(valor)} ventas`}
                        labelFormatter={(etiqueta) => `Hora ${String(etiqueta)}`}
                      />
                      <Bar dataKey="count" name="Ventas" fill="#b46f52" radius={[5, 5, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </section>

              <section className="panel" aria-labelledby="top-candles-title">
                <div className="panel__header">
                  <div>
                    <h2 id="top-candles-title">Velas más vendidas</h2>
                    <p>Ranking por unidades dentro del periodo.</p>
                  </div>
                </div>
                {reporte.topCandles.length === 0 ? (
                  <EstadoVacio titulo="Sin velas vendidas" />
                ) : (
                  <ol className="ranking-list">
                    {reporte.topCandles.map((vela, indice) => {
                      const maximo = reporte.topCandles[0]?.quantity ?? 1
                      return (
                        <li key={vela.candleId} className="ranking-item">
                          <span className="ranking-item__position">{indice + 1}</span>
                          <div className="ranking-item__body">
                            <div className="ranking-item__row">
                              <strong>{vela.name}</strong>
                              <span>{formatearMoneda(vela.total)}</span>
                            </div>
                            <div className="ranking-item__meta">
                              <Etiqueta tono="neutral">{vela.category}</Etiqueta>
                              <span>{vela.quantity} velas</span>
                            </div>
                            <div className="ranking-item__track">
                              <span
                                className="ranking-item__fill"
                                style={{ width: `${Math.max(6, (vela.quantity / maximo) * 100)}%` }}
                              />
                            </div>
                          </div>
                        </li>
                      )
                    })}
                  </ol>
                )}
              </section>

              <section className="panel" aria-labelledby="by-seller-title">
                <div className="panel__header">
                  <div>
                    <h2 id="by-seller-title">Ventas por vendedora</h2>
                    <p>Cantidad de velas y monto por integrante del equipo.</p>
                  </div>
                </div>
                {reporte.bySeller.length === 0 ? (
                  <EstadoVacio titulo="Sin ventas del equipo" />
                ) : (
                  <ul className="ranking-list">
                    {reporte.bySeller.map((vendedora) => {
                      const maximo = Math.max(...reporte.bySeller.map((elemento) => elemento.total), 1)
                      return (
                        <li key={vendedora.sellerId} className="ranking-item ranking-item--no-position">
                          <div className="ranking-item__body">
                            <div className="ranking-item__row">
                              <strong>{vendedora.sellerName}</strong>
                              <span>{formatearMoneda(vendedora.total)}</span>
                            </div>
                            <div className="ranking-item__meta">
                              <span>
                                {vendedora.salesCount} ventas · {vendedora.quantity} velas
                              </span>
                            </div>
                            <div className="ranking-item__track">
                              <span
                                className="ranking-item__fill"
                                style={{ width: `${Math.max(6, (vendedora.total / maximo) * 100)}%` }}
                              />
                            </div>
                          </div>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </section>

              <section className="panel" aria-labelledby="by-category-title">
                <div className="panel__header">
                  <div>
                    <h2 id="by-category-title">Ventas por categoría</h2>
                    <p>Qué familias aromáticas tienen más salida.</p>
                  </div>
                </div>
                {reporte.byCategory.length === 0 ? (
                  <EstadoVacio titulo="Sin datos por categoría" />
                ) : (
                  <div className="chart chart--pie">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={reporte.byCategory}
                          dataKey="total"
                          nameKey="category"
                          cx="50%"
                          cy="48%"
                          innerRadius={48}
                          outerRadius={82}
                          paddingAngle={2}
                        >
                          {reporte.byCategory.map((entrada) => (
                            <Cell
                              key={entrada.category}
                              fill={COLORES_CATEGORIA[entrada.category] ?? '#b46f52'}
                            />
                          ))}
                        </Pie>
                        <Tooltip formatter={(valor) => formatearMoneda(Number(valor))} />
                        <Legend
                          verticalAlign="bottom"
                          iconType="circle"
                          formatter={(valor) => <span className="chart-legend">{valor}</span>}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </section>

              <section className="panel" aria-labelledby="by-payment-title">
                <div className="panel__header">
                  <div>
                    <h2 id="by-payment-title">Ventas por método de pago</h2>
                    <p>Dato informativo del cobro; no se procesan pagos en línea.</p>
                  </div>
                </div>
                <div className="chart chart--bar">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={reporte.byPaymentMethod}
                      layout="vertical"
                      margin={{ top: 6, right: 18, left: 6, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#e4d9c8" horizontal={false} />
                      <XAxis
                        type="number"
                        tickFormatter={(valor) => formatearDineroEje(Number(valor))}
                        tick={{ fill: '#7c6d5e', fontSize: 11 }}
                        tickLine={false}
                        axisLine={{ stroke: '#e4d9c8' }}
                      />
                      <YAxis
                        type="category"
                        dataKey="label"
                        width={92}
                        tick={{ fill: '#7c6d5e', fontSize: 12 }}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip formatter={(valor) => formatearMoneda(Number(valor))} />
                      <Bar dataKey="total" name="Total" fill="#b46f52" radius={[0, 6, 6, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <ul className="payment-summary">
                  {reporte.byPaymentMethod.map((metodo) => (
                    <li key={metodo.method}>
                      <span>{metodo.label}</span>
                      <span>{metodo.count} ventas</span>
                      <strong>{formatearMoneda(metodo.total)}</strong>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="panel" aria-labelledby="report-low-stock-title">
                <div className="panel__header">
                  <div>
                    <h2 id="report-low-stock-title">Velas con stock bajo</h2>
                    <p>Para reponer antes de la próxima jornada.</p>
                  </div>
                  <Link to="/admin/velas" className="text-link">
                    Inventario <ArrowUpRight size={14} aria-hidden="true" />
                  </Link>
                </div>
                {reporte.lowStock.length === 0 ? (
                  <EstadoVacio
                    titulo="Todo el inventario está en orden"
                    descripcion="Ninguna vela activa tiene 6 unidades o menos."
                  />
                ) : (
                  <ul className="low-stock-list">
                    {reporte.lowStock.map((vela) => (
                      <li key={vela.id} className="low-stock-item">
                        <span
                          className="low-stock-item__thumb"
                          style={{ background: `${vela.color}40` }}
                        >
                          <IlustracionVela
                            ilustracion={vela.illustration}
                            color={vela.color}
                          />
                        </span>
                        <div className="low-stock-item__info">
                          <strong>{vela.name}</strong>
                          <span>{vela.category}</span>
                        </div>
                        <Etiqueta tono={vela.stock === 0 ? 'danger' : 'warning'}>
                          {vela.stock} u.
                        </Etiqueta>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          )}
        </>
      ) : null}
    </div>
  )
}
