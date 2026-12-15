import {
  ArrowRight,
  ArrowUpRight,
  Clock,
  Droplets,
  Leaf,
  Mail,
  MapPin,
  Package,
  Phone,
  Sparkles,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import TarjetaVela from '../../componentes/catalogo/TarjetaVela'
import { EsqueletoTarjeta, EstadoVacio, EstadoError } from '../../componentes/interfaz/Estados'
import { NEGOCIO, PILARES_ARTESANIA, ESTADISTICAS_PORTADA } from '../../configuracion/negocio'
import { useTituloDocumento } from '../../hooks/useTituloDocumento'
import { servicioVelas, aErrorServicio } from '../../servicios'
import type { VelaDTO } from '../../tipos'

const ICONOS_ARTESANIA = [Leaf, Droplets, Package]

export function PaginaInicio() {
  useTituloDocumento('Inicio')
  const [destacada, establecerDestacada] = useState<VelaDTO[]>([])
  const [cargando, establecerCargando] = useState(true)
  const [error, establecerError] = useState<string | null>(null)
  const [claveRecarga, establecerClaveRecarga] = useState(0)

  useEffect(() => {
    let activo = true
    establecerCargando(true)
    establecerError(null)
    servicioVelas
      .listar({ featured: true, active: true, pageSize: 4, sort: 'featured' })
      .then((resultado) => {
        if (!activo) return
        establecerDestacada(resultado.items)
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
    <>
      <section className="hero">
        <div className="container hero__grid">
          <div className="hero__copy">
            <p className="eyebrow">Velas aromáticas · La Paz, Bolivia</p>
            <h1 className="hero__title">
              Luz tibia para <em>rituales</em> de cada día
            </h1>
            <p className="hero__lead">
              En Edén elaboramos velas de cera vegetal en lotes pequeños, con aromas que
              acompañan el trabajo, el descanso y las reuniones. Cada pieza se vierte a mano y
              se deja curar antes de salir de nuestro taller.
            </p>
            <div className="hero__actions">
              <Link to="/catalogo" className="btn btn--primary btn--lg">
                Explorar el catálogo <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <a href="#historia" className="btn btn--outline btn--lg">
                Nuestra historia
              </a>
            </div>
            <dl className="hero__stats">
              {ESTADISTICAS_PORTADA.map((estadistica) => (
                <div key={estadistica.etiqueta} className="hero__stat">
                  <dt>{estadistica.valor}</dt>
                  <dd>{estadistica.etiqueta}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="hero__media">
            <div className="hero__arch">
              <img
                src="/images/velas1.png"
                alt="Velas artesanales de Edén encendidas sobre una mesa, con flores secas y luz cálida"
              />
            </div>
            <div className="hero__note">
              <span className="hero__note-icon" aria-hidden="true">
                <Sparkles size={17} />
              </span>
              <div>
                <strong>Hechas a mano</strong>
                <span>en nuestro taller de Munaypata, La Paz, desde {NEGOCIO.anioFundacion}.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--beige" id="destacadas">
        <div className="container">
          <div className="section-heading section-heading--center">
            <p className="eyebrow">Selección de la casa</p>
            <h2 className="section-heading__title">Velas destacadas</h2>
            <p className="section-heading__lead">
              Las que más se llevan nuestros clientes esta temporada: aromas redondos, larga
              duración y un packaging que queda bien como regalo.
            </p>
          </div>

          {cargando ? (
            <div className="catalog-grid" aria-hidden="true">
              {[0, 1, 2, 3].map((elemento) => (
                <EsqueletoTarjeta key={elemento} />
              ))}
            </div>
          ) : null}

          {!cargando && error ? (
            <EstadoError mensaje={error} alReintentar={() => establecerClaveRecarga((clave) => clave + 1)} />
          ) : null}

          {!cargando && !error && destacada.length === 0 ? (
            <EstadoVacio
              titulo="Estamos preparando la próxima tanda"
              descripcion="Muy pronto vas a encontrar aquí nuestras velas destacadas."
              accion={
                <Link to="/catalogo" className="btn btn--primary">
                  Ver catálogo
                </Link>
              }
            />
          ) : null}

          {!cargando && !error && destacada.length > 0 ? (
            <div className="catalog-grid">
              {destacada.map((vela) => (
                <TarjetaVela key={vela.id} vela={vela} />
              ))}
            </div>
          ) : null}

          <div className="section-cta">
            <Link to="/catalogo" className="btn btn--primary">
              Ver las 12 velas del catálogo
            </Link>
          </div>
        </div>
      </section>

      <section className="section story" id="historia">
        <div className="container story__grid">
          <div className="story__copy">
            <p className="eyebrow">Nuestra historia</p>
            <h2 className="section-heading__title">Un taller pequeño, muchas horas de calma</h2>
            <p>
              Edén nació en una cocina de la zona de Munaypata, con un lote de doce velas y
              muchas horas de prueba. Hoy seguimos trabajando igual: derretimos la cera en
              lotes pequeños, combinamos las esencias a mano y dejamos curar cada pieza durante
              veinticuatro horas antes de etiquetarla.
            </p>
            <p>
              Nuestro punto de venta está en la Feria de Alasitas, sector Litoral, donde puedes
              oler cada vela antes de llevarla. El taller, en la Av. Eduardo Avaroa, es el lugar
              donde nacen las mezclas y donde recibimos a quien quiera conocer el proceso con
              cita previa.
            </p>
            <p>
              Creemos que una vela bien hecha no decora: acompaña. Por eso elegimos aromas que
              no saturan y frascos que se pueden reutilizar en casa.
            </p>
            <Link to="/catalogo" className="btn btn--outline">
              Conocer los aromas <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
          <div className="story__media">
            <img
              src="/images/velas2.jpg"
              alt="Ilustración del taller de Edén: mesa de trabajo con velas, frascos, cera y plantas"
            />
            <span className="story__caption">Taller de Edén · Munaypata, La Paz</span>
          </div>
        </div>
      </section>

      <section className="section section--craft">
        <div className="container">
          <div className="section-heading section-heading--center">
            <p className="eyebrow">Nuestro oficio</p>
            <h2 className="section-heading__title">Tres decisiones que no negociamos</h2>
          </div>
          <div className="craft-grid">
            {PILARES_ARTESANIA.map((pilar, indice) => {
              const Icono = ICONOS_ARTESANIA[indice] ?? Leaf
              return (
                <article key={pilar.titulo} className="craft-card">
                  <span className="craft-card__icon" aria-hidden="true">
                    <Icono size={20} strokeWidth={1.5} />
                  </span>
                  <h3>{pilar.titulo}</h3>
                  <p>{pilar.texto}</p>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section className="section section--beige" id="visitanos">
        <div className="container">
          <div className="section-heading section-heading--center">
            <p className="eyebrow">Visítanos</p>
            <h2 className="section-heading__title">Te esperamos en la feria</h2>
            <p className="section-heading__lead">
              Puedes probar cada aroma antes de comprar. Sin cita previa en Alasitas y con
              coordinación previa para conocer el taller.
            </p>
          </div>

          <div className="visit-grid">
            <article className="visit-card">
              <span className="visit-card__icon" aria-hidden="true">
                <MapPin size={20} strokeWidth={1.5} />
              </span>
              <p className="eyebrow">Punto de venta</p>
              <h3>{NEGOCIO.tienda.nombre}</h3>
              <p className="visit-card__address">{NEGOCIO.tienda.direccion}</p>
              <p className="visit-card__note">{NEGOCIO.tienda.nota}</p>
              <Link to="/contacto" className="text-link">
                Cómo llegar <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            </article>

            <article className="visit-card">
              <span className="visit-card__icon" aria-hidden="true">
                <Leaf size={20} strokeWidth={1.5} />
              </span>
              <p className="eyebrow">Taller de elaboración</p>
              <h3>{NEGOCIO.taller.nombre}</h3>
              <p className="visit-card__address">{NEGOCIO.taller.direccion}</p>
              <p className="visit-card__note">{NEGOCIO.taller.nota}</p>
              <Link to="/contacto" className="text-link">
                Coordinar una visita <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            </article>

            <article className="visit-card">
              <span className="visit-card__icon" aria-hidden="true">
                <Clock size={20} strokeWidth={1.5} />
              </span>
              <p className="eyebrow">Horario y contacto</p>
              <h3>Abiertos toda la semana</h3>
              <p className="visit-card__address">{NEGOCIO.tienda.horario}</p>
              <p className="visit-card__note">{NEGOCIO.taller.horario}</p>
              <div className="visit-card__links">
                <a href={`tel:${NEGOCIO.telefonoHref}`} className="text-link">
                  <Phone size={14} aria-hidden="true" /> {NEGOCIO.telefono}
                </a>
                <a href={`mailto:${NEGOCIO.correo}`} className="text-link">
                  <Mail size={14} aria-hidden="true" /> {NEGOCIO.correo}
                </a>
              </div>
            </article>
          </div>

          <p className="section-note">{NEGOCIO.entrega.texto}</p>
        </div>
      </section>
    </>
  )
}
