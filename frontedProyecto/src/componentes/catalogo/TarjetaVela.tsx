import { useNavigate } from 'react-router-dom'
import { mapaRutas } from '@/configuracion/rutas'
import type { Vela } from '@/tipos'
import { useAutenticacion } from '@/hooks/useAutenticacion'
import EtiquetaStock from './EtiquetaStock'

type Propiedades = {
  vela: Vela
}

/**
 * Tarjeta de vela (catálogo público, dashboard y página de vendedora).
 * Incluye imagen real (`imageUrl`), stock con mínimo de la vela y acción principal según permisos.
 * La tarjeta es navegable; el botón detiene la propagación para no duplicar acciones.
 */
export default function TarjetaVela({ vela }: Propiedades) {
  const navegar = useNavigate()
  const { usuario } = useAutenticacion()

  const puedeRegistrarVenta =
    usuario != null && (usuario.role === 'seller' || usuario.role === 'owner')
  const puedeEditar = usuario != null && usuario.role === 'owner'

  const accion = puedeRegistrarVenta
    ? { etiqueta: 'Registrar venta', ruta: mapaRutas.registrarVenta }
    : puedeEditar
      ? { etiqueta: 'Editar vela', ruta: mapaRutas.editarVela.replace(':id', vela.id) }
      : { etiqueta: 'Ver detalle', ruta: mapaRutas.detalleVela.replace(':id', vela.id) }

  const enRutaVenta = accion.ruta === mapaRutas.registrarVenta
  const stockBajo = vela.stock <= vela.minStock

  return (
    <article
      className={`candle-card${stockBajo ? ' candle-card--low-stock' : ''}`}
      onClick={() => navegar(accion.ruta)}
      tabIndex={0}
      onKeyDown={(evento) => {
        if (evento.key === 'Enter' || evento.key === ' ') {
          evento.preventDefault()
          navegar(accion.ruta)
        }
      }}
      aria-label={`Vela ${vela.name}, ${vela.stock} unidades en stock. ${accion.etiqueta}`}
    >
      <div className="candle-card__media">
        {vela.imageUrl ? (
          <img
            className="candle-card__img"
            src={vela.imageUrl}
            alt={vela.name}
            width={400}
            height={300}
            loading="lazy"
          />
        ) : (
          <span aria-hidden="true">🕯</span>
        )}
      </div>
      <div className="candle-card__body">
        <h3 className="candle-card__name">{vela.name}</h3>
        <p className="candle-card__description">{vela.description}</p>
        <div className="candle-card__footer">
          <span className="candle-card__price">{vela.price} Bs</span>
          <EtiquetaStock vela={vela} stockMinimo={vela.minStock} />
        </div>
        <span
          className={`candle-card__action${enRutaVenta ? ' candle-card__action--register' : ''}`}
          onClick={(evento) => {
            evento.stopPropagation()
            navegar(accion.ruta)
          }}
          aria-hidden="true"
        >
          {accion.etiqueta}
        </span>
      </div>
    </article>
  )
}
