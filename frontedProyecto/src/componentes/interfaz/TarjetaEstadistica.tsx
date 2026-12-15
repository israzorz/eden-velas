import type { ReactNode } from 'react'
import { combinarClases } from '../../utilidades/varios'

interface PropiedadesTarjetaEstadistica {
  etiqueta: string
  valor: ReactNode
  pista?: ReactNode
  icono?: ReactNode
  tono?: 'cream' | 'brown' | 'accent'
}

export function TarjetaEstadistica({ etiqueta, valor, pista, icono, tono = 'cream' }: PropiedadesTarjetaEstadistica) {
  return (
    <article className={combinarClases('stat-card', `stat-card--${tono}`)}>
      <div className="stat-card__top">
        <p className="stat-card__label">{etiqueta}</p>
        {icono ? (
          <span className="stat-card__icon" aria-hidden="true">
            {icono}
          </span>
        ) : null}
      </div>
      <p className="stat-card__value">{valor}</p>
      {pista ? <div className="stat-card__hint">{pista}</div> : null}
    </article>
  )
}
