import { Flame } from 'lucide-react'
import { Link } from 'react-router-dom'
import { combinarClases } from '../../utilidades/varios'

interface PropiedadesLogotipo {
  variante?: 'dark' | 'light'
  hasta?: string
  className?: string
}

export function Logotipo({ variante = 'dark', hasta = '/', className }: PropiedadesLogotipo) {
  return (
    <Link
      to={hasta}
      className={combinarClases('logo', `logo--${variante}`, className)}
      aria-label="Edén · ir al inicio"
    >
      <span className="logo__mark" aria-hidden="true">
        <Flame size={17} strokeWidth={1.6} />
      </span>
      <span className="logo__word">EDÉN</span>
    </Link>
  )
}
