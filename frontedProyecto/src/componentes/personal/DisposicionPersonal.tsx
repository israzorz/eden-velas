import { LogOut, Menu, ShoppingCart, Store, X } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Logotipo } from '../marca/Logotipo'
import { useAutenticacion } from '../../hooks/useAutenticacion'
import { combinarClases } from '../../utilidades/varios'

interface PropiedadesDisposicionPersonal {
  navegacion: Array<{ ruta: string; etiqueta: string; icono: ReactNode; fin?: boolean }>
  etiquetaRol: string
  alAbrirCarrito?: () => void
  carritoAbierto?: boolean
  cantidadCarrito?: number
  panelCarrito?: ReactNode
}

function iniciales(nombre: string): string {
  return nombre
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte.charAt(0).toUpperCase())
    .join('')
}

export function DisposicionPersonal({ navegacion, etiquetaRol, alAbrirCarrito, carritoAbierto, cantidadCarrito = 0, panelCarrito }: PropiedadesDisposicionPersonal) {
  const { usuario, cerrarSesion } = useAutenticacion()
  const navegar = useNavigate()
  const ubicacion = useLocation()
  const [menuAbierto, establecerMenuAbierto] = useState(false)
  const [cerrandoSesion, establecerCerrandoSesion] = useState(false)

  useEffect(() => {
    establecerMenuAbierto(false)
  }, [ubicacion.pathname])

  async function manejarCierreSesion() {
    establecerCerrandoSesion(true)
    try {
      await cerrarSesion()
      navegar('/acceso', { replace: true })
    } finally {
      establecerCerrandoSesion(false)
    }
  }

  const nombre = usuario?.fullName ?? 'Personal de Edén'

  return (
    <div className={combinarClases('staff-shell', alAbrirCarrito && 'staff-shell--seller')}>
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>

      {menuAbierto ? (
        <button
          type="button"
          className="staff-overlay"
          aria-label="Cerrar menú"
          onClick={() => establecerMenuAbierto(false)}
        />
      ) : null}

      <aside
        id="staff-sidebar"
        className={combinarClases('staff-sidebar', menuAbierto && 'is-open')}
        aria-label="Panel de gestión"
      >
        <div className="staff-sidebar__brand">
          <Logotipo variante="light" hasta="/" />
          <button
            type="button"
            className="icon-button staff-sidebar__close"
            aria-label="Cerrar menú"
            onClick={() => establecerMenuAbierto(false)}
          >
            <X size={19} />
          </button>
        </div>
        <p className="staff-sidebar__role">{etiquetaRol}</p>

        <nav className="staff-nav" aria-label="Secciones del panel">
          {navegacion.map((elemento) => (
            <NavLink
              key={elemento.ruta}
              to={elemento.ruta}
              end={elemento.fin}
              className={({ isActive: estaActivo }) =>
                combinarClases('staff-nav__link', estaActivo && 'is-active')
              }
            >
              <span className="staff-nav__icon" aria-hidden="true">
                {elemento.icono}
              </span>
              <span>{elemento.etiqueta}</span>
            </NavLink>
          ))}
        </nav>

        <div className="staff-sidebar__bottom">
          <Link to="/" className="staff-store-link">
            <Store size={16} aria-hidden="true" /> Ver la tienda
          </Link>
          <div className="staff-user">
            <span className="avatar" aria-hidden="true">
              {iniciales(nombre)}
            </span>
            <div className="staff-user__info">
              <strong>{nombre}</strong>
              <span>@{usuario?.username ?? 'personal'}</span>
            </div>
          </div>
          <button
            type="button"
            className="staff-logout"
            onClick={manejarCierreSesion}
            disabled={cerrandoSesion}
          >
            <LogOut size={16} aria-hidden="true" />
            {cerrandoSesion ? 'Cerrando sesión…' : 'Cerrar sesión'}
          </button>
        </div>
      </aside>

      <div className="staff-main">
        <header className="staff-topbar">
          <button
            type="button"
            className="icon-button staff-topbar__menu"
            aria-expanded={menuAbierto}
            aria-controls="staff-sidebar"
            aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
            onClick={() => establecerMenuAbierto((valor) => !valor)}
          >
            <Menu size={21} />
          </button>
          <span className="staff-topbar__title">{etiquetaRol}</span>
          {alAbrirCarrito ? (
            <button
              type="button"
              className={combinarClases('icon-button staff-topbar__cart', cantidadCarrito > 0 && 'is-filled')}
              aria-label={`${carritoAbierto ? 'Cerrar' : 'Abrir'} carrito de compra${cantidadCarrito > 0 ? `, ${cantidadCarrito} artículos` : ''}`}
              aria-expanded={carritoAbierto}
              onClick={alAbrirCarrito}
            >
              <ShoppingCart size={20} aria-hidden="true" />
              {cantidadCarrito > 0 ? <span className="staff-topbar__cart-count">{cantidadCarrito}</span> : null}
            </button>
          ) : null}
          <div className="staff-topbar__user">
            <span className="avatar avatar--sm" aria-hidden="true">
              {iniciales(nombre)}
            </span>
            <span>{nombre}</span>
          </div>
        </header>
        <main className="staff-content" id="contenido">
          <Outlet />
        </main>
        {panelCarrito}
      </div>
    </div>
  )
}
