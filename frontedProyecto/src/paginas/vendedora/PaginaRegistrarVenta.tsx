import {
  ArrowLeftRight,
  Banknote,
  CheckCircle2,
  Minus,
  Plus,
  QrCode,
  Search,
  ShoppingBag,
  X,
  Trash2,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useCarritoVenta } from '../../hooks/useCarritoVenta'
import { useTituloDocumento } from '../../hooks/useTituloDocumento'
import { Link } from 'react-router-dom'
import { IlustracionVela } from '../../componentes/catalogo/IlustracionVela'
import EtiquetaStock from '../../componentes/catalogo/EtiquetaStock'
import { Boton } from '../../componentes/interfaz/Boton'
import { Campo } from '../../componentes/interfaz/Campo'
import {
  EstadoVacio,
  EstadoError,
  AlertaEnLinea,
  EstadoCarga,
} from '../../componentes/interfaz/Estados'
import { useAutenticacion } from '../../hooks/useAutenticacion'
import { servicioVelas, servicioVentas, aErrorServicio } from '../../servicios'
import {
  ETIQUETAS_METODO_PAGO,
  type Vela,
  type MetodoPago,
  type VentaDTO,
} from '../../tipos'
import { formatearMoneda, formatearClaveFechaLarga, formatearFechaHora } from '../../utilidades/formato'
import { combinarClases } from '../../utilidades/varios'
import { claveFechaHoy } from '../../utilidades/fechas'

interface EntradaCarrito {
  idVela: string
  cantidad: number
}

const OPCIONES_PAGO: Array<{
  valor: MetodoPago
  etiqueta: string
  descripcion: string
  icono: typeof Banknote
}> = [
  {
    valor: 'efectivo',
    etiqueta: 'Efectivo',
    descripcion: 'Cobro en el puesto',
    icono: Banknote,
  },
  {
    valor: 'qr',
    etiqueta: 'QR',
    descripcion: 'Registro del método',
    icono: QrCode,
  },
  {
    valor: 'transferencia',
    etiqueta: 'Transferencia',
    descripcion: 'Registro del método',
    icono: ArrowLeftRight,
  },
]

export function PaginaRegistrarVenta() {
  useTituloDocumento('Catálogo de ventas')
  const { carritoAbierto, cerrarCarrito, establecerCantidadCarrito } = useCarritoVenta()
  const { usuario } = useAutenticacion()
  const [velas, establecerVelas] = useState<Vela[]>([])
  const [cargando, establecerCargando] = useState(true)
  const [error, establecerError] = useState<string | null>(null)
  const [claveRecarga, establecerClaveRecarga] = useState(0)
  const [busqueda, establecerBusqueda] = useState('')
  const [carrito, establecerCarrito] = useState<EntradaCarrito[]>([])
  const [metodoPago, establecerMetodoPago] = useState<MetodoPago>('efectivo')
  const [nota, establecerNota] = useState('')
  const [enviando, establecerEnviando] = useState(false)
  const [errorEnvio, establecerErrorEnvio] = useState<string | null>(null)
  const [exito, establecerExito] = useState<VentaDTO | null>(null)

  useEffect(() => {
    if (!carritoAbierto) establecerExito(null)
  }, [carritoAbierto])

  useEffect(() => {
    let activo = true
    establecerCargando(true)
    establecerError(null)
    servicioVelas
      .listar({ active: true, pageSize: 100, sort: 'featured' })
      .then((resultado) => {
        if (!activo) return
        establecerVelas(resultado.items)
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

  const busquedaNormalizada = busqueda.trim().toLowerCase()
  const velasVisibles = busquedaNormalizada
    ? velas.filter((vela) =>
        [vela.name, vela.aroma, vela.category, ...vela.notes]
          .join(' ')
          .toLowerCase()
          .includes(busquedaNormalizada),
      )
    : velas

  const elementosCarrito = carrito.flatMap((entrada) => {
    const vela = velas.find((elemento) => elemento.id === entrada.idVela)
    return vela ? [{ vela, cantidad: entrada.cantidad }] : []
  })
  const cantidadCarrito = elementosCarrito.reduce((suma, elemento) => suma + elemento.cantidad, 0)
  useEffect(() => establecerCantidadCarrito(cantidadCarrito), [cantidadCarrito, establecerCantidadCarrito])
  const total = Math.round(
    elementosCarrito.reduce((suma, elemento) => suma + elemento.vela.price * elemento.cantidad, 0) * 100,
  ) / 100

  function cantidadEnCarrito(idVela: string): number {
    return carrito.find((entrada) => entrada.idVela === idVela)?.cantidad ?? 0
  }

  function agregarVela(vela: Vela) {
    if (vela.stock <= 0) return
    establecerCarrito((anterior) => {
      const existente = anterior.find((entrada) => entrada.idVela === vela.id)
      if (!existente) return [...anterior, { idVela: vela.id, cantidad: 1 }]
      if (existente.cantidad >= vela.stock) return anterior
      return anterior.map((entrada) =>
        entrada.idVela === vela.id
          ? { ...entrada, cantidad: entrada.cantidad + 1 }
          : entrada,
      )
    })
  }

  function cambiarCantidad(idVela: string, incremento: number) {
    const vela = velas.find((elemento) => elemento.id === idVela)
    if (!vela) return
    establecerCarrito((anterior) =>
      anterior.flatMap((entrada) => {
        if (entrada.idVela !== idVela) return [entrada]
        const siguiente = entrada.cantidad + incremento
        if (siguiente <= 0) return []
        if (siguiente > vela.stock) return [entrada]
        return [{ ...entrada, cantidad: siguiente }]
      }),
    )
  }

  function eliminarVela(idVela: string) {
    establecerCarrito((anterior) => anterior.filter((entrada) => entrada.idVela !== idVela))
  }

  async function manejarEnvio() {
    establecerErrorEnvio(null)
    if (elementosCarrito.length === 0) {
      establecerErrorEnvio('Agrega al menos una vela para registrar la venta.')
      return
    }
    establecerEnviando(true)
    try {
      const venta = await servicioVentas.crear({
        items: carrito.map((entrada) => ({
          candleId: entrada.idVela,
          quantity: entrada.cantidad,
        })),
        paymentMethod: metodoPago,
        note: nota,
      })
      establecerExito(venta)
      establecerCarrito([])
      establecerNota('')
      establecerMetodoPago('efectivo')
      establecerClaveRecarga((clave) => clave + 1)
    } catch (causa) {
      establecerErrorEnvio(aErrorServicio(causa).message)
    } finally {
      establecerEnviando(false)
    }
  }

  if (exito) {
    return (
      <div className="sale-drawer-backdrop" onMouseDown={(evento) => evento.target === evento.currentTarget && cerrarCarrito()}>
        <section className="sale-drawer sale-drawer--success" role="dialog" aria-modal="true" aria-labelledby="sale-success-title">
          <button type="button" className="icon-button sale-drawer__close" onClick={cerrarCarrito} aria-label="Cerrar carrito"><X size={20} /></button>
          <div className="sale-success">
          <span className="sale-success__icon" aria-hidden="true">
            <CheckCircle2 size={30} />
          </span>
          <p className="eyebrow">Venta registrada</p>
          <h1 id="sale-success-title">¡Listo! La venta quedó guardada</h1>
          <p className="sale-success__meta">
            {exito.code} · {formatearFechaHora(exito.createdAt)} · {exito.sellerName}
          </p>

          <dl className="sale-success__summary">
            <div>
              <dt>Total</dt>
              <dd>{formatearMoneda(exito.total)}</dd>
            </div>
            <div>
              <dt>Método</dt>
              <dd>{ETIQUETAS_METODO_PAGO[exito.paymentMethod]}</dd>
            </div>
            <div>
              <dt>Velas</dt>
              <dd>
                {exito.items.reduce((suma, elemento) => suma + elemento.quantity, 0)} unidades
              </dd>
            </div>
          </dl>

          <ul className="sale-success__items">
            {exito.items.map((elemento) => (
              <li key={elemento.candleId}>
                <span>
                  {elemento.quantity} × {elemento.candleName}
                </span>
                <span>{formatearMoneda(elemento.subtotal)}</span>
              </li>
            ))}
          </ul>

          <div className="sale-success__actions">
            <Boton variante="primary" onClick={() => establecerExito(null)}>
              Registrar otra compra
            </Boton>
            <Link to="/vendedora/ventas" className="btn btn--outline">
              Ver mis ventas de hoy
            </Link>
          </div>
          </div>
        </section>
      </div>
    )
  }

  return (
    <>
    <div className="staff-page">
      <header className="page-heading">
        <div>
          <p className="eyebrow">Vendedora</p>
          <h1>Catálogo de velas</h1>
          <p className="page-heading__lead">Selecciona las velas y agrégalas a la compra. Puedes combinar varios aromas en el mismo ticket.</p>
          <p className="page-heading__meta">
            <ShoppingBag size={15} aria-hidden="true" /> Hoy · {formatearClaveFechaLarga(claveFechaHoy())}
          </p>
        </div>
      </header>

      <div className="sale-layout sale-layout--catalog">
        <section className="sale-catalog" aria-labelledby="sale-catalog-title">
          <div className="sale-catalog__toolbar">
            <h2 id="sale-catalog-title">Velas disponibles</h2>
            <div className="search-input sale-catalog__search">
              <Search size={16} aria-hidden="true" />
              <input
                type="search"
                className="input"
                placeholder="Buscar por nombre o aroma…"
                aria-label="Buscar velas disponibles"
                value={busqueda}
                onChange={(evento) => establecerBusqueda(evento.target.value)}
              />
            </div>
          </div>

          {cargando ? <EstadoCarga etiqueta="Cargando velas…" /> : null}

          {!cargando && error ? (
            <EstadoError mensaje={error} alReintentar={() => establecerClaveRecarga((clave) => clave + 1)} />
          ) : null}

          {!cargando && !error && velasVisibles.length === 0 ? (
            <EstadoVacio
              titulo="No hay velas para mostrar"
              descripcion="Prueba con otra búsqueda o revisa el inventario con la dueña."
            />
          ) : null}

          {!cargando && !error && velasVisibles.length > 0 ? (
            <div className="sale-grid">
              {velasVisibles.map((vela) => {
                const enCarrito = cantidadEnCarrito(vela.id)
                const agotada = vela.stock <= 0
                return (
                  <article
                    key={vela.id}
                    className={combinarClases('sale-product', agotada && 'is-soldout')}
                  >
                    <div
                      className="sale-product__media"
                      style={{
                        background: `linear-gradient(150deg, ${vela.color}4d, #fffdf8)`,
                      }}
                    >
                      {vela.imageUrl ? (
                        <img
                          className="table-thumb__img"
                          src={vela.imageUrl}
                          alt={vela.name}
                          width={64}
                          height={64}
                          loading="lazy"
                        />
                      ) : (
                        <IlustracionVela
                          ilustracion={vela.illustration}
                          color={vela.color}
                        />
                      )}
                    </div>
                    <div className="sale-product__body">
                      <span className="sale-product__category">{vela.category}</span>
                      <h3>{vela.name}</h3>
                      <p className="sale-product__aroma">{vela.aroma}</p>
                      <div className="sale-product__footer">
                        <span className="price">{formatearMoneda(vela.price)}</span>
                        <EtiquetaStock vela={vela} stockMinimo={vela.minStock} />
                      </div>
                      <div className="sale-product__actions">
                        <Boton
                          tamano="sm"
                          variante={enCarrito > 0 ? 'primary' : 'outline'}
                          onClick={() => agregarVela(vela)}
                          disabled={agotada || enCarrito >= vela.stock}
                          icono={<Plus size={14} />}
                        >
                          {agotada ? 'Sin stock' : 'Agregar'}
                        </Boton>
                        {enCarrito > 0 ? (
                          <span className="sale-product__badge">{enCarrito} en la venta</span>
                        ) : null}
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          ) : null}
        </section>
      </div>
    </div>

    {carritoAbierto ? (
      <div className="sale-drawer-backdrop" onMouseDown={(evento) => evento.target === evento.currentTarget && cerrarCarrito()}>
      <section className="sale-drawer sale-drawer--checkout" role="dialog" aria-modal="true" aria-labelledby="sale-drawer-title">
      <header className="sale-drawer__header">
        <div>
          <p className="eyebrow">Carrito de compra</p>
          <h1 id="sale-drawer-title">Tu ticket</h1>
        </div>
        <button type="button" className="icon-button sale-drawer__close" onClick={cerrarCarrito} aria-label="Cerrar carrito"><X size={20} /></button>
      </header>
        <aside className="sale-ticket" aria-labelledby="sale-ticket-title">
          <div className="sale-ticket__header">
            <div>
              <p className="eyebrow">Ticket</p>
              <h2 id="sale-ticket-title">Resumen de la venta</h2>
            </div>
            <span className="sale-ticket__count">
              {cantidadCarrito} {cantidadCarrito === 1 ? 'vela' : 'velas'}
            </span>
          </div>

          {elementosCarrito.length === 0 ? (
            <div className="sale-ticket__empty">
              <p>Tu ticket está vacío.</p>
              <span>Agrega velas desde el catálogo para comenzar.</span>
            </div>
          ) : (
            <ul className="ticket-items">
              {elementosCarrito.map(({ vela, cantidad }) => (
                <li key={vela.id} className="ticket-item">
                  <div className="ticket-item__info">
                    <strong>{vela.name}</strong>
                    <span>{formatearMoneda(vela.price)} c/u</span>
                  </div>
                  <div className="qty-control">
                    <button
                      type="button"
                      className="qty-control__button"
                      onClick={() => cambiarCantidad(vela.id, -1)}
                      aria-label={`Quitar una unidad de ${vela.name}`}
                    >
                      <Minus size={14} aria-hidden="true" />
                    </button>
                    <span className="qty-control__value" aria-label={`Cantidad: ${cantidad}`}>
                      {cantidad}
                    </span>
                    <button
                      type="button"
                      className="qty-control__button"
                      onClick={() => cambiarCantidad(vela.id, 1)}
                      disabled={cantidad >= vela.stock}
                      aria-label={`Agregar una unidad de ${vela.name}`}
                    >
                      <Plus size={14} aria-hidden="true" />
                    </button>
                  </div>
                  <span className="ticket-item__subtotal">
                    {formatearMoneda(vela.price * cantidad)}
                  </span>
                  <button
                    type="button"
                    className="icon-button icon-button--sm"
                    onClick={() => eliminarVela(vela.id)}
                    aria-label={`Quitar ${vela.name} de la venta`}
                  >
                    <Trash2 size={15} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="sale-ticket__total">
            <span>Total a cobrar</span>
            <strong>{formatearMoneda(total)}</strong>
          </div>

          <fieldset className="payment-fieldset">
            <legend>Método de pago</legend>
            <div className="payment-options">
              {OPCIONES_PAGO.map((opcion) => {
                const Icono = opcion.icono
                return (
                  <label
                    key={opcion.valor}
                    className={combinarClases(
                      'payment-option',
                      metodoPago === opcion.valor && 'is-selected',
                    )}
                  >
                    <input
                      type="radio"
                      name="payment-method"
                      value={opcion.valor}
                      checked={metodoPago === opcion.valor}
                      onChange={() => establecerMetodoPago(opcion.valor)}
                      className="visually-hidden"
                    />
                    <Icono size={18} aria-hidden="true" />
                    <span>
                      <strong>{opcion.etiqueta}</strong>
                      <small>{opcion.descripcion}</small>
                    </span>
                  </label>
                )
              })}
            </div>
          </fieldset>

          <Campo etiqueta="Nota (opcional)" htmlFor="sale-note">
            <textarea
              id="sale-note"
              className="textarea"
              rows={2}
              maxLength={300}
              placeholder="Ej. para regalo, cliente recurrente…"
              value={nota}
              onChange={(evento) => establecerNota(evento.target.value)}
            />
          </Campo>

          {errorEnvio ? <AlertaEnLinea tono="error">{errorEnvio}</AlertaEnLinea> : null}

          <Boton
            variante="primary"
            tamano="lg"
            anchoCompleto
            onClick={manejarEnvio}
            cargando={enviando}
            disabled={elementosCarrito.length === 0}
          >
            Registrar venta
          </Boton>
          <p className="sale-ticket__hint">
            El método de pago es solo informativo: no se procesan pagos en línea. Vendedora:{' '}
            {usuario?.fullName}.
          </p>
        </aside>
      </section>
      </div>
    ) : null}
    </>
  )
}
