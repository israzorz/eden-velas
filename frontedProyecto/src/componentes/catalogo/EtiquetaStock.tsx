import type { Vela } from '@/tipos'

type Propiedades = {
  /** Vela a mostrar (permite derivar stock y mínimo). */
  vela?: Vela
  /** Si no se pasa la vela, se pueden pasar los valores directos. */
  existencias?: number
  stockMinimo?: number
  /** Estado explícito de stock bajo (para resaltar por accesibilidad). */
  bajo?: boolean
}

/**
 * Etiqueta de estado de stock de una vela.
 * Estados de vocabulario público para el catálogo: agotada (stock 0),
 * pocas unidades (stock ≤ mínimo) o disponible. `minStock` se asume 2 cuando
 * no se envía. `aria-label` en texto para lectores de pantalla; el color no es
 * la única señal.
 */
export default function EtiquetaStock({ vela, existencias, stockMinimo, bajo }: Propiedades) {
  const actual = existencias ?? vela?.stock ?? 0
  const minimo = stockMinimo ?? vela?.minStock ?? 2
  const esBajo = bajo ?? actual <= minimo
  const esAgotada = actual <= 0

  return (
    <span
      className={`stock-badge ${esAgotada ? 'stock-badge--none' : esBajo ? 'stock-badge--low' : ''}`}
      aria-label={
        esAgotada
          ? 'Agotada'
          : esBajo
            ? `Pocas unidades: ${actual} disponibles`
            : `Disponible: ${actual} unidades`
      }
    >
      {esAgotada ? 'Agotada' : esBajo ? `Pocas unidades (${actual})` : 'Disponible'}
    </span>
  )
}
