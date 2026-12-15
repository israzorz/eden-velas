import {
  ArrowUpRight,
  Camera,
  Clock,
  Leaf,
  Mail,
  MapPin,
  Phone,
  Store,
} from 'lucide-react'
import { PortadaPagina } from '../../componentes/disposicion/PortadaPagina'
import { NEGOCIO } from '../../configuracion/negocio'
import { useTituloDocumento } from '../../hooks/useTituloDocumento'

function urlMapa(direccion: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(direccion)}`
}

export function PaginaContacto() {
  useTituloDocumento('Contacto')

  return (
    <>
      <PortadaPagina
        antetitulo="Contacto"
        titulo={
          <>
            Estamos en la feria y en <em>el taller</em>
          </>
        }
        descripcion="Ven a oler las velas, conversar sobre los aromas o coordinar una visita al taller. Aquí encontrarás las direcciones, los horarios y cómo comunicarte con nosotros."
      />

      <section className="section section--contact">
        <div className="container">
          <div className="contact-grid">
            <article className="contact-card">
              <span className="contact-card__icon" aria-hidden="true">
                <Store size={22} strokeWidth={1.5} />
              </span>
              <p className="eyebrow">Punto de venta</p>
              <h2>{NEGOCIO.tienda.nombre}</h2>
              <p className="contact-card__line">
                <MapPin size={17} aria-hidden="true" />
                <span>{NEGOCIO.tienda.direccion}</span>
              </p>
              <p className="contact-card__line">
                <Clock size={17} aria-hidden="true" />
                <span>{NEGOCIO.tienda.horario}</span>
              </p>
              <p className="contact-card__note">{NEGOCIO.tienda.nota}</p>
              <a
                className="text-link"
                href={urlMapa(NEGOCIO.tienda.direccion)}
                target="_blank"
                rel="noreferrer"
              >
                Abrir en mapas <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </article>

            <article className="contact-card">
              <span className="contact-card__icon" aria-hidden="true">
                <Leaf size={22} strokeWidth={1.5} />
              </span>
              <p className="eyebrow">Taller de elaboración</p>
              <h2>{NEGOCIO.taller.nombre}</h2>
              <p className="contact-card__line">
                <MapPin size={17} aria-hidden="true" />
                <span>{NEGOCIO.taller.direccion}</span>
              </p>
              <p className="contact-card__line">
                <Clock size={17} aria-hidden="true" />
                <span>{NEGOCIO.taller.horario}</span>
              </p>
              <p className="contact-card__note">{NEGOCIO.taller.nota}</p>
              <a
                className="text-link"
                href={urlMapa(NEGOCIO.taller.direccion)}
                target="_blank"
                rel="noreferrer"
              >
                Abrir en mapas <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </article>
          </div>

          <div className="contact-info">
            <a className="contact-info__item" href={`tel:${NEGOCIO.telefonoHref}`}>
              <span className="contact-info__icon" aria-hidden="true">
                <Phone size={18} />
              </span>
              <span>
                <strong>Teléfono</strong>
                {NEGOCIO.telefono}
              </span>
            </a>
            <a className="contact-info__item" href={`mailto:${NEGOCIO.correo}`}>
              <span className="contact-info__icon" aria-hidden="true">
                <Mail size={18} />
              </span>
              <span>
                <strong>Correo</strong>
                {NEGOCIO.correo}
              </span>
            </a>
            <a
              className="contact-info__item"
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
            >
              <span className="contact-info__icon" aria-hidden="true">
                <Camera size={18} />
              </span>
              <span>
                <strong>Instagram</strong>
                {NEGOCIO.instagram}
              </span>
            </a>
            <div className="contact-info__item">
              <span className="contact-info__icon" aria-hidden="true">
                <Clock size={18} />
              </span>
              <span>
                <strong>Horario del taller</strong>
                {NEGOCIO.taller.horario}
              </span>
            </div>
          </div>

          <div className="contact-help-grid">
            <div className="contact-map">
              <img
                src="/images/alasitas.png"
                alt="Mapa ilustrado con las referencias de la Feria de Alasitas y el taller de Edén en La Paz"
              />
            </div>
            <div className="contact-steps">
              <p className="eyebrow">Cómo llegar</p>
              <h2>Dos lugares, una misma casa</h2>
              <ol className="contact-steps__list">
                <li>
                  <strong>Feria de Alasitas, sector Litoral.</strong> Es nuestro punto de venta
                  principal. Busca el puesto de velas Edén entre los artesanos; si tienes dudas,
                  llámanos y te guiamos.
                </li>
                <li>
                  <strong>Taller en Av. Eduardo Avaroa, zona Munaypata.</strong> Las visitas se
                  coordinan con cita previa por teléfono o correo. No es un punto de venta
                  abierto al público.
                </li>
              </ol>
              <p className="contact-note">{NEGOCIO.entrega.texto}</p>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
