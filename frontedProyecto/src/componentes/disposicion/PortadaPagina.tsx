import type { ReactNode } from 'react'

export function PortadaPagina({
  antetitulo,
  titulo,
  descripcion,
  children,
}: {
  antetitulo: string
  titulo: ReactNode
  descripcion?: string
  children?: ReactNode
}) {
  return (
    <section className="page-hero">
      <div className="container page-hero__inner">
        <p className="eyebrow">{antetitulo}</p>
        <h1 className="page-hero__title">{titulo}</h1>
        {descripcion ? <p className="page-hero__lead">{descripcion}</p> : null}
        {children ? <div className="page-hero__actions">{children}</div> : null}
      </div>
    </section>
  )
}
