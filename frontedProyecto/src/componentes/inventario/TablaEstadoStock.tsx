import { IlustracionVela } from '../catalogo/IlustracionVela'
import { Etiqueta } from '../interfaz/Etiqueta'
import type { NivelStock, EstadoStockDTO } from '../../tipos'
import { combinarClases } from '../../utilidades/varios'

const ETIQUETAS_ESTADO: Record<NivelStock, string> = {
  normal: 'Normal',
  bajo: 'Stock bajo',
  agotado: 'Agotado',
}

const TONOS_ESTADO: Record<NivelStock, 'success' | 'warning' | 'danger'> = {
  normal: 'success',
  bajo: 'warning',
  agotado: 'danger',
}

interface PropiedadesTablaEstadoStock {
  elementos: EstadoStockDTO[]
  /** Muestra la columna de publicación (activa / eliminada). */
  mostrarPublicacion?: boolean
}

/** Tabla compartida de existencias (dueña y vendedora en solo lectura). */
export function TablaEstadoStock({ elementos, mostrarPublicacion = false }: PropiedadesTablaEstadoStock) {
  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th scope="col">Vela</th>
            <th scope="col">Categoría</th>
            <th scope="col">Stock actual</th>
            <th scope="col">Stock mínimo</th>
            <th scope="col">Estado</th>
            {mostrarPublicacion ? <th scope="col">Publicación</th> : null}
          </tr>
        </thead>
        <tbody>
          {elementos.map((elemento) => (
            <tr key={elemento.id} className={combinarClases(elemento.state !== 'normal' && 'is-flagged')}>
              <td>
                <div className="table-product">
                  <span className="table-thumb" style={{ background: `${elemento.color}40` }}>
                    {elemento.imageUrl ? (
                      <img
                        className="table-thumb__img"
                        src={elemento.imageUrl}
                        alt={`Foto de ${elemento.name}`}
                      />
                    ) : (
                      <IlustracionVela ilustracion={elemento.illustration} color={elemento.color} />
                    )}
                  </span>
                  <div>
                    <strong>{elemento.name}</strong>
                    <span className="table-subtext">
                      {elemento.active ? 'En catálogo' : 'Fuera de catálogo'}
                    </span>
                  </div>
                </div>
              </td>
              <td>
                <Etiqueta tono="neutral">{elemento.category}</Etiqueta>
              </td>
              <td className="table-number">
                <strong>{elemento.stock}</strong> u.
              </td>
              <td className="table-number">{elemento.minStock} u.</td>
              <td>
                <Etiqueta tono={TONOS_ESTADO[elemento.state]}>{ETIQUETAS_ESTADO[elemento.state]}</Etiqueta>
              </td>
              {mostrarPublicacion ? (
                <td>
                  {elemento.deletedAt ? (
                    <Etiqueta tono="neutral">Eliminada</Etiqueta>
                  ) : elemento.active ? (
                    <Etiqueta tono="success">Publicada</Etiqueta>
                  ) : (
                    <Etiqueta tono="warning">Inactiva</Etiqueta>
                  )}
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
