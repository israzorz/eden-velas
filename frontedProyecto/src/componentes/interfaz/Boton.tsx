import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { combinarClases } from '../../utilidades/varios'

type VarianteBoton = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
type TamanoBoton = 'sm' | 'md' | 'lg'

interface PropiedadesBoton extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: VarianteBoton
  tamano?: TamanoBoton
  cargando?: boolean
  icono?: ReactNode
  anchoCompleto?: boolean
}

export function Boton({
  variante = 'primary',
  tamano = 'md',
  cargando = false,
  icono,
  anchoCompleto = false,
  className,
  children,
  disabled,
  type = 'button',
  ...rest
}: PropiedadesBoton) {
  return (
    <button
      type={type}
      className={combinarClases(
        'btn',
        `btn--${variante}`,
        `btn--${tamano}`,
        anchoCompleto && 'btn--full',
        className,
      )}
      disabled={disabled || cargando}
      aria-busy={cargando || undefined}
      {...rest}
    >
      {cargando ? <span className="spinner spinner--sm" aria-hidden="true" /> : icono}
      <span>{children}</span>
    </button>
  )
}
