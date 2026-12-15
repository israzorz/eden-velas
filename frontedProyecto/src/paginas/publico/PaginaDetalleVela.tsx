import {
  ArrowLeft,
  ArrowUpRight,
  Clock,
  Flame,
  Leaf,
  MapPin,
  Scale,
  Sparkles,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { IlustracionVela } from '../../componentes/catalogo/IlustracionVela'
import EtiquetaStock from '../../componentes/catalogo/EtiquetaStock'
import { AlertaEnLinea, EstadoCarga, EstadoError } from '../../componentes/interfaz/Estados'
import { NEGOCIO } from '../../configuracion/negocio'
import { useTituloDocumento } from '../../hooks/useTituloDocumento'
import { servicioVelas, aErrorServicio } from '../../servicios'
import type { Vela } from '../../tipos'
import { formatearMoneda } from '../../utilidades/formato'

const ETIQUETAS_ILUSTRACION: Record<Vela['illustration'], string> = {
  jar: 'Frasco de vidrio',
  single: 'Vela única',
  trio: 'Trío de velas',
}

export function PaginaDetalleVela() {
  const { id } = useParams<{ id: string }>()
  const [vela, establecerVela] = useState<Vela | null>(null)
  const [cargando, establecerCargando] = useState(true)
  const [error, establecerError] = useState<string | null>(null)
  const [claveRecarga, establecerClaveRecarga] = useState(0)

  useTituloDocumento(vela ? vela.name : 'Detalle de vela')

  useEffect(() => {
    if (!id) return
    let activo = true
    establecerCargando(true)
    establecerError(null)
    servicioVelas
      .obtenerPorId(id)
      .then((elemento) => {
        if (!activo) return
        establecerVela(elemento)
        establecerCargando(false)
      })
      .catch((causa) => {
        if (!activo) return
        establecerError(aErrorServicio(causa).message)
        establecerVela(null)
        establecerCargando(false)
      })
    return () => {
      activo = false
    }
  }, [id, claveRecarga])

  return (
    <section className="section section--detail">
      <div className="container">
        <nav className="breadcrumb" aria-label="Miga de pan">
          <Link to="/">Inicio</Link>
          <span aria-hidden="true">/</span>
          <Link to="/catalogo">Catálogo</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{vela?.name ?? 'Detalle'}</span>
        </nav>

        {cargando ? <EstadoCarga etiqueta="Buscando la vela…" /> : null}

        {!cargando && error ? (
          <div className="detail-error">
            <EstadoError
              mensaje={error}
              alReintentar={() => establecerClaveRecarga((clave) => clave + 1)}
            />
            <Link to="/catalogo" className="btn btn--outline">
              <ArrowLeft size={15} aria-hidden="true" /> Volver al catálogo
            </Link>
          </div>
        ) : null}

        {!cargando && !error && vela ? (
          <>
            <div className="detail-grid">
              <div
                className="detail-media"
                style={{
                  background: `linear-gradient(155deg, ${vela.color}66 0%, ${vela.color}24 48%, #fffdf8 100%)`,
                }}
              >
                <span className="detail-media__badge">{vela.category}</span>
                {vela.imageUrl ? (
                  <img
                    className="detail-media__img"
                    src={vela.imageUrl}
                    alt={vela.name}
                    width={520}
                    height={520}
                    loading="lazy"
                  />
                ) : (
                  <>
                    <IlustracionVela
                      ilustracion={vela.illustration}
                      color={vela.color}
                      className="detail-media__art"
                      etiqueta={`Ilustración de ${vela.name}`}
                    />
                    <p className="detail-media__caption">
                      Ilustración de referencia · {ETIQUETAS_ILUSTRACION[vela.illustration]}
                    </p>
                  </>
                )}
              </div>

              <div className="detail-info">
                <p className="eyebrow">
                  {vela.category} · {vela.aroma}
                </p>
                <h1 className="detail-title">{vela.name}</h1>
                <p className="detail-description">{vela.description}</p>

                <div className="detail-notes">
                  <h2 className="detail-subtitle">
                    <Sparkles size={16} aria-hidden="true" /> Notas aromáticas
                  </h2>
                  <ul className="note-list">
                    {vela.notes.map((nota) => (
                      <li key={nota} className="note-chip">
                        {nota}
                      </li>
                    ))}
                  </ul>
                </div>

                <dl className="detail-specs">
                  <div>
                    <dt>
                      <Scale size={16} aria-hidden="true" /> Peso
                    </dt>
                    <dd>{vela.weightGrams} g</dd>
                  </div>
                  <div>
                    <dt>
                      <Clock size={16} aria-hidden="true" /> Duración
                    </dt>
                    <dd>{vela.burnHours} horas</dd>
                  </div>
                  <div>
                    <dt>
                      <Leaf size={16} aria-hidden="true" /> Cera
                    </dt>
                    <dd>Vegetal de soya</dd>
                  </div>
                  <div>
                    <dt>
                      <Flame size={16} aria-hidden="true" /> Formato
                    </dt>
                    <dd>{ETIQUETAS_ILUSTRACION[vela.illustration]}</dd>
                  </div>
                </dl>

                <div className="detail-purchase">
                  <div className="detail-price">
                    <span className="detail-price__value">{formatearMoneda(vela.price)}</span>
                    <EtiquetaStock vela={vela} stockMinimo={vela.minStock} />
                  </div>
                  {vela.deletedAt != null ? (
                    <AlertaEnLinea tono="warning">
                      Esta vela fue retirada del catálogo y ya no está disponible para venta.
                    </AlertaEnLinea>
                  ) : (
                    <>
                      {!vela.active ? (
                        <AlertaEnLinea tono="warning">
                          Esta vela ya no forma parte del catálogo activo. Escríbenos si quieres
                          consultar por una reposición.
                        </AlertaEnLinea>
                      ) : vela.stock > 0 ? (
                        <p className="detail-availability">
                          Disponible en la Feria de Alasitas, sector Litoral. Puedes probar el aroma
                          antes de llevarla.
                        </p>
                      ) : (
                        <p className="detail-availability">
                          Por ahora está agotada. Consúltanos por la próxima tanda en la feria o por
                          teléfono.
                        </p>
                      )}
                      {vela.stock > 0 && vela.stock <= vela.minStock ? (
                        <AlertaEnLinea tono="warning">
                          Quedan pocas unidades ({vela.stock}). Si la necesitas, consúltanos con
                          anticipación.
                        </AlertaEnLinea>
                      ) : null}
                    </>
                  )}
                  <div className="detail-actions">
                    <Link to="/contacto" className="btn btn--primary">
                      <MapPin size={16} aria-hidden="true" /> Visítanos en Alasitas
                    </Link>
                    <Link to="/catalogo" className="btn btn--outline">
                      Ver más velas <ArrowUpRight size={15} aria-hidden="true" />
                    </Link>
                  </div>
                  <p className="detail-no-cart">
                    No hay compras en línea ni carrito. La venta se realiza directamente en{' '}
                    {NEGOCIO.tienda.direccionCorta} o coordinando una visita al taller.
                  </p>
                </div>
              </div>
            </div>

            <div className="detail-back">
              <Link to="/catalogo" className="text-link">
                <ArrowLeft size={15} aria-hidden="true" /> Volver al catálogo completo
              </Link>
            </div>
          </>
        ) : null}
      </div>
    </section>
  )
}
