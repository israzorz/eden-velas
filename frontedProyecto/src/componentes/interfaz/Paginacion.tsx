import { ChevronLeft, ChevronRight } from 'lucide-react'
import { combinarClases } from '../../utilidades/varios'

interface PropiedadesPaginacion {
  pagina: number
  tamanoPagina: number
  total: number
  totalPaginas: number
  alCambiarPagina: (pagina: number) => void
  etiquetaElemento?: string
}

export function Paginacion({
  pagina,
  tamanoPagina,
  total,
  totalPaginas,
  alCambiarPagina,
  etiquetaElemento = 'resultados',
}: PropiedadesPaginacion) {
  if (total === 0) return null
  const desde = (pagina - 1) * tamanoPagina + 1
  const hasta = Math.min(pagina * tamanoPagina, total)

  return (
    <nav className="pagination" aria-label="Paginación">
      <p className="pagination__summary">
        Mostrando {desde}–{hasta} de {total} {etiquetaElemento}
      </p>
      <div className="pagination__controls">
        <button
          type="button"
          className={combinarClases('pagination__button', pagina <= 1 && 'is-disabled')}
          onClick={() => alCambiarPagina(pagina - 1)}
          disabled={pagina <= 1}
          aria-label="Página anterior"
        >
          <ChevronLeft size={17} aria-hidden="true" />
        </button>
        <span className="pagination__page" aria-current="page">
          {pagina} / {totalPaginas}
        </span>
        <button
          type="button"
          className={combinarClases('pagination__button', pagina >= totalPaginas && 'is-disabled')}
          onClick={() => alCambiarPagina(pagina + 1)}
          disabled={pagina >= totalPaginas}
          aria-label="Página siguiente"
        >
          <ChevronRight size={17} aria-hidden="true" />
        </button>
      </div>
    </nav>
  )
}
