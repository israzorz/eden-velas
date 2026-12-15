import { AlertTriangle, Inbox, RotateCcw } from 'lucide-react'
import type { ReactNode } from 'react'
import { combinarClases } from '../../utilidades/varios'
import { Boton } from './Boton'

export function EstadoCarga({ etiqueta = 'Cargando…' }: { etiqueta?: string }) {
  return (
    <div className="state state--loading" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <p>{etiqueta}</p>
    </div>
  )
}

export function CargadorPagina({ etiqueta = 'Cargando Edén…' }: { etiqueta?: string }) {
  return (
    <div className="page-loader">
      <div className="page-loader__mark" aria-hidden="true">
        <span className="flame-dot" />
      </div>
      <p>{etiqueta}</p>
    </div>
  )
}

export function EstadoError({
  mensaje,
  alReintentar,
  etiquetaReintentar = 'Reintentar',
}: {
  mensaje: string
  alReintentar?: () => void
  etiquetaReintentar?: string
}) {
  return (
    <div className="state state--error" role="alert">
      <span className="state__icon state__icon--error" aria-hidden="true">
        <AlertTriangle size={22} />
      </span>
      <div>
        <h3 className="state__title">Algo no salió como esperábamos</h3>
        <p>{mensaje}</p>
      </div>
      {alReintentar ? (
        <Boton variante="outline" tamano="sm" onClick={alReintentar} icono={<RotateCcw size={15} />}>
          {etiquetaReintentar}
        </Boton>
      ) : null}
    </div>
  )
}

export function EstadoVacio({
  titulo,
  descripcion,
  accion,
  icono,
}: {
  titulo: string
  descripcion?: string
  accion?: ReactNode
  icono?: ReactNode
}) {
  return (
    <div className="state state--empty">
      <span className="state__icon" aria-hidden="true">
        {icono ?? <Inbox size={22} />}
      </span>
      <h3 className="state__title">{titulo}</h3>
      {descripcion ? <p>{descripcion}</p> : null}
      {accion ? <div className="state__action">{accion}</div> : null}
    </div>
  )
}

export function Esqueleto({ className }: { className?: string }) {
  return <div className={combinarClases('skeleton', className)} aria-hidden="true" />
}

export function EsqueletoTarjeta() {
  return (
    <div className="candle-card candle-card--skeleton" aria-hidden="true">
      <Esqueleto className="skeleton--media" />
      <div className="candle-card__body">
        <Esqueleto className="skeleton--line skeleton--short" />
        <Esqueleto className="skeleton--line skeleton--title" />
        <Esqueleto className="skeleton--line" />
        <Esqueleto className="skeleton--line" />
      </div>
    </div>
  )
}

export function AlertaEnLinea({
  tono = 'error',
  children,
}: {
  tono?: 'error' | 'success' | 'info' | 'warning'
  children: ReactNode
}) {
  return (
    <div className={combinarClases('alert', `alert--${tono}`)} role={tono === 'error' ? 'alert' : 'status'}>
      {children}
    </div>
  )
}
