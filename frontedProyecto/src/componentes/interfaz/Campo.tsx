import type { ReactNode } from 'react'
import { combinarClases } from '../../utilidades/varios'

interface PropiedadesCampo {
  etiqueta: string
  htmlFor: string
  error?: string
  pista?: string
  required?: boolean
  children: ReactNode
  className?: string
}

export function Campo({
  etiqueta,
  htmlFor,
  error,
  pista,
  required = false,
  children,
  className,
}: PropiedadesCampo) {
  return (
    <div className={combinarClases('field', error && 'field--error', className)}>
      <label className="field__label" htmlFor={htmlFor}>
        {etiqueta}
        {required ? <span aria-hidden="true"> *</span> : null}
      </label>
      {children}
      {pista && !error ? (
        <p className="field__hint" id={`${htmlFor}-hint`}>
          {pista}
        </p>
      ) : null}
      {error ? (
        <p className="field__error" id={`${htmlFor}-error`} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}
