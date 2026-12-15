import { KeyRound, Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Logotipo } from '../marca/Logotipo'
import { combinarClases } from '../../utilidades/varios'

const ELEMENTOS_NAVEGACION = [
  { ruta: '/', etiqueta: 'Inicio', fin: true },
  { ruta: '/catalogo', etiqueta: 'Catálogo' },
  { ruta: '/contacto', etiqueta: 'Contacto' },
]

export function Encabezado() {
  const [abierto, establecerAbierto] = useState(false)
  const ubicacion = useLocation()

  useEffect(() => {
    establecerAbierto(false)
  }, [ubicacion.pathname])

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Logotipo />
        <nav className="site-nav" aria-label="Navegación principal">
          {ELEMENTOS_NAVEGACION.map((elemento) => (
            <NavLink
              key={elemento.ruta}
              to={elemento.ruta}
              end={elemento.fin}
              className={({ isActive: estaActivo }) =>
                combinarClases('site-nav__link', estaActivo && 'is-active')
              }
            >
              {elemento.etiqueta}
            </NavLink>
          ))}
        </nav>
        <div className="site-header__actions">
          <Link to="/acceso" className="btn btn--primary btn--sm site-header__access">
            <KeyRound size={14} aria-hidden="true" />
            <span>Acceso personal</span>
          </Link>
          <button
            type="button"
            className="icon-button site-header__toggle"
            aria-expanded={abierto}
            aria-controls="mobile-menu"
            aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'}
            onClick={() => establecerAbierto((valor) => !valor)}
          >
            {abierto ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>
      <div
        className={combinarClases('mobile-menu', abierto && 'is-open')}
        id="mobile-menu"
        hidden={!abierto}
      >
        <nav className="mobile-menu__nav" aria-label="Navegación móvil">
          {ELEMENTOS_NAVEGACION.map((elemento) => (
            <NavLink
              key={elemento.ruta}
              to={elemento.ruta}
              end={elemento.fin}
              className={({ isActive: estaActivo }) =>
                combinarClases('mobile-menu__link', estaActivo && 'is-active')
              }
              onClick={() => establecerAbierto(false)}
            >
              {elemento.etiqueta}
            </NavLink>
          ))}
          <Link
            to="/acceso"
            className="btn btn--primary mobile-menu__cta"
            onClick={() => establecerAbierto(false)}
          >
            <KeyRound size={15} aria-hidden="true" />
            Acceso personal
          </Link>
        </nav>
      </div>
    </header>
  )
}
