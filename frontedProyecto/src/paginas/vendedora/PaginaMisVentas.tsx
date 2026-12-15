import { CalendarDays, ReceiptText, RefreshCw, ShoppingBag, Sparkles } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Etiqueta } from '../../componentes/interfaz/Etiqueta'
import { Boton } from '../../componentes/interfaz/Boton'
import { EstadoVacio, EstadoError, EstadoCarga } from '../../componentes/interfaz/Estados'
import { TarjetaEstadistica } from '../../componentes/interfaz/TarjetaEstadistica'
import { useTituloDocumento } from '../../hooks/useTituloDocumento'
import { servicioVentas, aErrorServicio } from '../../servicios'
import { ETIQUETAS_METODO_PAGO, type ResumenVentasHoyDTO } from '../../tipos'
import { formatearMoneda, formatearClaveFechaLarga, formatearHora } from '../../utilidades/formato'

export function PaginaMisVentas() {
  useTituloDocumento('Mis ventas de hoy')
  const navegar = useNavigate()
  const [resumen, establecerResumen] = useState<ResumenVentasHoyDTO | null>(null)
  const [cargando, establecerCargando] = useState(true)
  const [error, establecerError] = useState<string | null>(null)
  const [claveRecarga, establecerClaveRecarga] = useState(0)

  useEffect(() => {
    let activo = true
    establecerCargando(true)
    establecerError(null)
    servicioVentas
      .listarHoy()
      .then((resultado) => {
        if (!activo) return
        establecerResumen(resultado)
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

  return (
    <div className="staff-page">
      <header className="page-heading">
        <div>
          <p className="eyebrow">Vendedora</p>
          <h1>Mis ventas de hoy</h1>
          <p className="page-heading__lead">
            Revisa las ventas que registraste durante la jornada y el resumen del día.
          </p>
          {resumen ? (
            <p className="page-heading__meta">
              <CalendarDays size={15} aria-hidden="true" /> {formatearClaveFechaLarga(resumen.date)}
            </p>
          ) : null}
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
          <Boton variante="primary" onClick={() => navegar('/vendedora/registrar-venta')} icono={<ShoppingBag size={15} aria-hidden="true" />}>
            Registrar compra
          </Boton>
        </div>
      </header>

      {cargando && !resumen ? <EstadoCarga etiqueta="Cargando tus ventas…" /> : null}

      {!cargando && error ? (
        <EstadoError mensaje={error} alReintentar={() => establecerClaveRecarga((clave) => clave + 1)} />
      ) : null}

      {!error && resumen ? (
        <>
          <div className="summary-grid summary-grid--3">
            <TarjetaEstadistica
              etiqueta="Ventas de hoy"
              valor={resumen.salesCount}
              pista="Ventas completadas"
              icono={<ReceiptText size={18} />}
            />
            <TarjetaEstadistica
              etiqueta="Velas vendidas"
              valor={resumen.candlesSold}
              pista="Unidades que salieron del stock"
              icono={<Sparkles size={18} />}
            />
            <TarjetaEstadistica
              etiqueta="Total del día"
              valor={formatearMoneda(resumen.total)}
              pista="No incluye ventas anuladas"
              icono={<ShoppingBag size={18} />}
              tono="brown"
            />
          </div>

          <section className="panel" aria-labelledby="today-sales-title">
            <div className="panel__header">
              <div>
                <h2 id="today-sales-title">Detalle de la jornada</h2>
                <p>Las ventas anuladas se muestran marcadas y no suman al total.</p>
              </div>
            </div>

            {resumen.sales.length === 0 ? (
              <EstadoVacio
                titulo="Todavía no registraste ventas hoy"
                descripcion="Cuando registres la primera venta del día, aparecerá aquí con su hora exacta y su total."
                accion={
                  <Boton variante="primary" onClick={() => navegar('/vendedora/registrar-venta')}>Registrar una compra</Boton>
                }
              />
            ) : (
              <ul className="today-sales">
                {resumen.sales.map((venta) => (
                  <li key={venta.id} className="today-sale">
                    <div className="today-sale__time">
                      <strong>{formatearHora(venta.createdAt)}</strong>
                      <span>{venta.code}</span>
                    </div>
                    <div className="today-sale__body">
                      <div className="today-sale__title">
                        <h3>
                          {venta.items.reduce((suma, elemento) => suma + elemento.quantity, 0)}{' '}
                          {venta.items.reduce((suma, elemento) => suma + elemento.quantity, 0) === 1
                            ? 'vela'
                            : 'velas'}
                        </h3>
                        <Etiqueta tono={venta.status === 'completed' ? 'success' : 'danger'}>
                          {venta.status === 'completed' ? 'Completada' : 'Anulada'}
                        </Etiqueta>
                      </div>
                      <p className="today-sale__items">
                        {venta.items
                          .map((elemento) => `${elemento.quantity} × ${elemento.candleName}`)
                          .join(' · ')}
                      </p>
                      <div className="today-sale__meta">
                        <Etiqueta tono="neutral">
                          {ETIQUETAS_METODO_PAGO[venta.paymentMethod]}
                        </Etiqueta>
                        {venta.note ? <span>{venta.note}</span> : null}
                      </div>
                    </div>
                    <div className="today-sale__total">
                      <strong>{formatearMoneda(venta.total)}</strong>
                      <span>{venta.status === 'completed' ? 'Cobrado' : 'Anulada'}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      ) : null}
    </div>
  )
}
