import { Camera, Clock, Mail, MapPin, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import { NEGOCIO } from '../../configuracion/negocio'
import { Logotipo } from '../marca/Logotipo'

export function PiePagina() {
  return (
    <footer className="site-footer">
      <div className="container site-footer__grid">
        <div className="site-footer__brand">
          <Logotipo variante="light" />
          <p>
            Velas aromáticas artesanales elaboradas en La Paz con cera vegetal de soya y
            esencias naturales. Piezas en lotes pequeños, para que cada vela tenga su propio
            carácter.
          </p>
          <a
            className="site-footer__social"
            href="https://instagram.com"
            target="_blank"
            rel="noreferrer"
          >
            <Camera size={16} aria-hidden="true" /> {NEGOCIO.instagram}
          </a>
        </div>

        <div className="site-footer__column">
          <h2 className="site-footer__title">Explora</h2>
          <ul className="site-footer__list">
            <li>
              <Link to="/">Inicio</Link>
            </li>
            <li>
              <Link to="/catalogo">Catálogo completo</Link>
            </li>
            <li>
              <Link to="/contacto">Contacto</Link>
            </li>
            <li>
              <Link to="/acceso">Acceso del personal</Link>
            </li>
          </ul>
        </div>

        <div className="site-footer__column">
          <h2 className="site-footer__title">Visítanos</h2>
          <ul className="site-footer__list site-footer__list--icons">
            <li>
              <MapPin size={16} aria-hidden="true" />
              <span>
                <strong>Punto de venta:</strong> {NEGOCIO.tienda.direccion}
              </span>
            </li>
            <li>
              <MapPin size={16} aria-hidden="true" />
              <span>
                <strong>Taller:</strong> {NEGOCIO.taller.direccion}
              </span>
            </li>
            <li>
              <Clock size={16} aria-hidden="true" />
              <span>{NEGOCIO.tienda.horario}</span>
            </li>
            <li>
              <Phone size={16} aria-hidden="true" />
              <a href={`tel:${NEGOCIO.telefonoHref}`}>{NEGOCIO.telefono}</a>
            </li>
            <li>
              <Mail size={16} aria-hidden="true" />
              <a href={`mailto:${NEGOCIO.correo}`}>{NEGOCIO.correo}</a>
            </li>
          </ul>
        </div>
      </div>
      <div className="container site-footer__bottom">
        <p>© {new Date().getFullYear()} Edén. Todos los derechos reservados.</p>
        <p>Tienda artesanal · sin carrito ni pagos en línea.</p>
      </div>
    </footer>
  )
}
