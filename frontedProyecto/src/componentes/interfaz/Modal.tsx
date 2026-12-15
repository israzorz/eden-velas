import { X } from 'lucide-react'
import { useEffect, useId, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { combinarClases } from '../../utilidades/varios'

interface PropiedadesModal {
  abierto: boolean
  titulo: string
  descripcion?: string
  alCerrar: () => void
  children: ReactNode
  pie?: ReactNode
  tamano?: 'sm' | 'md' | 'lg'
}

export function Modal({
  abierto,
  titulo,
  descripcion,
  alCerrar,
  children,
  pie,
  tamano = 'md',
}: PropiedadesModal) {
  const idTitulo = useId()
  const idDescripcion = useId()
  const refPanel = useRef<HTMLDivElement>(null)
  // Guardamos la última función de cierre para que el efecto de abajo no
  // dependa de ella: si dependiera, cada render (p. ej. al escribir en un
  // input del modal) re-ejecutaría el efecto y robaría el foco al formulario.
  const refAlCerrar = useRef(alCerrar)

  useEffect(() => {
    refAlCerrar.current = alCerrar
  })

  useEffect(() => {
    if (!abierto) return
    function manejarTeclaPresionada(evento: KeyboardEvent) {
      if (evento.key === 'Escape') refAlCerrar.current()
    }
    document.addEventListener('keydown', manejarTeclaPresionada)
    const desbordamientoPrevio = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    refPanel.current?.focus()
    return () => {
      document.removeEventListener('keydown', manejarTeclaPresionada)
      document.body.style.overflow = desbordamientoPrevio
    }
  }, [abierto])

  if (!abierto) return null

  return createPortal(
    <div
      className="modal-overlay"
      onMouseDown={(evento) => {
        if (evento.target === evento.currentTarget) alCerrar()
      }}
    >
      <div
        className={combinarClases('modal', `modal--${tamano}`)}
        role="dialog"
        aria-modal="true"
        aria-labelledby={idTitulo}
        aria-describedby={descripcion ? idDescripcion : undefined}
        ref={refPanel}
        tabIndex={-1}
      >
        <header className="modal__header">
          <div>
            <h2 className="modal__title" id={idTitulo}>
              {titulo}
            </h2>
            {descripcion ? (
              <p className="modal__description" id={idDescripcion}>
                {descripcion}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            className="icon-button"
            onClick={alCerrar}
            aria-label="Cerrar ventana"
          >
            <X size={19} aria-hidden="true" />
          </button>
        </header>
        <div className="modal__body">{children}</div>
        {pie ? <footer className="modal__footer">{pie}</footer> : null}
      </div>
    </div>,
    document.body,
  )
}
