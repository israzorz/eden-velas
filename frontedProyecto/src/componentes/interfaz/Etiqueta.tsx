import type { ReactNode } from 'react'
import { combinarClases } from '../../utilidades/varios'

type TonoEtiqueta = 'neutral' | 'success' | 'warning' | 'danger' | 'accent' | 'brown'

export function Etiqueta({
  tono = 'neutral',
  children,
  className,
}: {
  tono?: TonoEtiqueta
  children: ReactNode
  className?: string
}) {
  return <span className={combinarClases('badge', `badge--${tono}`, className)}>{children}</span>
}
