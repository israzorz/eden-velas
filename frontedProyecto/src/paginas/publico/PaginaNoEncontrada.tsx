import { ArrowLeft, Flame } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useTituloDocumento } from '../../hooks/useTituloDocumento'

export function PaginaNoEncontrada() {
  useTituloDocumento('Página no encontrada')

  return (
    <section className="section not-found">
      <div className="container not-found__inner">
        <span className="not-found__icon" aria-hidden="true">
          <Flame size={26} strokeWidth={1.4} />
        </span>
        <p className="eyebrow">Error 404</p>
        <h1>Esta página se apagó</h1>
        <p>
          El enlace que buscas no existe o cambió de lugar. Vuelve al inicio o explora el
          catálogo para encontrar tu próxima vela.
        </p>
        <div className="not-found__actions">
          <Link to="/" className="btn btn--primary">
            <ArrowLeft size={15} aria-hidden="true" /> Volver al inicio
          </Link>
          <Link to="/catalogo" className="btn btn--outline">
            Ver catálogo
          </Link>
        </div>
      </div>
    </section>
  )
}
