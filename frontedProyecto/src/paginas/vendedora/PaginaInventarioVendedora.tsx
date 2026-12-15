import { Package, Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { TablaEstadoStock } from '../../componentes/inventario/TablaEstadoStock'
import { Boton } from '../../componentes/interfaz/Boton'
import { Campo } from '../../componentes/interfaz/Campo'
import { Paginacion } from '../../componentes/interfaz/Paginacion'
import {
  EstadoVacio,
  EstadoError,
  AlertaEnLinea,
  EstadoCarga,
} from '../../componentes/interfaz/Estados'
import { useTituloDocumento } from '../../hooks/useTituloDocumento'
import { servicioInventario, aErrorServicio } from '../../servicios'
import type { Paginado, NivelStock, EstadoStockDTO } from '../../tipos'

const TAMANO_PAGINA = 15

export function PaginaInventarioVendedora() {
  useTituloDocumento('Existencias')
  const [busqueda, establecerBusqueda] = useState('')
  const [estadoFiltro, establecerEstadoFiltro] = useState<NivelStock | ''>('')
  const [pagina, establecerPagina] = useState(1)
  const [resultado, establecerResultado] = useState<Paginado<EstadoStockDTO> | null>(null)
  const [cargando, establecerCargando] = useState(true)
  const [error, establecerError] = useState<string | null>(null)
  const [claveRecarga, establecerClaveRecarga] = useState(0)

  useEffect(() => {
    let activo = true
    establecerCargando(true)
    establecerError(null)
    servicioInventario
      .obtenerEstadoStock({
        search: busqueda.trim() || undefined,
        state: estadoFiltro || undefined,
        page: pagina,
        pageSize: TAMANO_PAGINA,
      })
      .then((elementos) => {
        if (!activo) return
        establecerResultado(elementos)
        establecerCargando(false)
      })
      .catch((causa) => {
        if (!activo) return
        establecerError(aErrorServicio(causa).message)
        establecerCargando(false)
      })
    return () => {
      activo = false
    }
  }, [busqueda, estadoFiltro, pagina, claveRecarga])

  const cantidadBajas = resultado
    ? resultado.items.filter((elemento) => elemento.state !== 'normal').length
    : 0
  const tieneFiltros = busqueda !== '' || estadoFiltro !== ''

  return (
    <div className="staff-page">
      <header className="page-heading">
        <div>
          <p className="eyebrow">Vendedora</p>
          <h1>Existencias</h1>
          <p className="page-heading__lead">
            Consulta el stock actual de las velas. Esta vista es de solo lectura: los cambios
            de stock los registra la dueña desde el inventario.
          </p>
        </div>
      </header>

      <section className="panel" aria-labelledby="seller-stock-title">
        <div className="panel__header panel__header--filters">
          <div>
            <h2 id="seller-stock-title">Stock del catálogo</h2>
            <p>Consulta por nombre, categoría o estado.</p>
          </div>
          <div className="catalog-admin-filters">
            <Campo etiqueta="Buscar" htmlFor="seller-stock-search">
              <div className="search-input">
                <Search size={16} aria-hidden="true" />
                <input
                  id="seller-stock-search"
                  type="search"
                  className="input"
                  placeholder="Nombre de la vela…"
                  value={busqueda}
                  onChange={(evento) => {
                    establecerBusqueda(evento.target.value)
                    establecerPagina(1)
                  }}
                />
              </div>
            </Campo>
            <Campo etiqueta="Estado" htmlFor="seller-stock-state">
              <select
                id="seller-stock-state"
                className="select"
                value={estadoFiltro}
                onChange={(evento) => {
                  establecerEstadoFiltro(evento.target.value as NivelStock | '')
                  establecerPagina(1)
                }}
              >
                <option value="">Todos</option>
                <option value="normal">Normal</option>
                <option value="bajo">Stock bajo</option>
                <option value="agotado">Agotado</option>
              </select>
            </Campo>
          </div>
        </div>

        {cantidadBajas > 0 ? (
          <AlertaEnLinea tono="warning">
            Hay {cantidadBajas} {cantidadBajas === 1 ? 'vela' : 'velas'} con stock bajo o agotado.
            Avisa a la dueña para reponer antes de la feria.
          </AlertaEnLinea>
        ) : null}

        {cargando && !resultado ? <EstadoCarga etiqueta="Cargando existencias…" /> : null}

        {!cargando && error ? (
          <EstadoError mensaje={error} alReintentar={() => establecerClaveRecarga((clave) => clave + 1)} />
        ) : null}

        {!cargando && !error && resultado && resultado.items.length === 0 ? (
          <EstadoVacio
            titulo={tieneFiltros ? 'Sin resultados con esos filtros' : 'No hay velas registradas'}
            descripcion={
              tieneFiltros
                ? 'Prueba con otra búsqueda.'
                : 'Pronto verás aquí el inventario de la tienda.'
            }
            icono={<Package size={22} />}
            accion={
              tieneFiltros ? (
                <Boton
                  variante="outline"
                  onClick={() => {
                    establecerBusqueda('')
                    establecerEstadoFiltro('')
                    establecerPagina(1)
                  }}
                >
                  Limpiar filtros
                </Boton>
              ) : undefined
            }
          />
        ) : null}

        {!cargando && !error && resultado && resultado.items.length > 0 ? (
          <>
            <TablaEstadoStock elementos={resultado.items} />
            <Paginacion
              pagina={resultado.page}
              tamanoPagina={resultado.pageSize}
              total={resultado.total}
              totalPaginas={resultado.totalPages}
              alCambiarPagina={establecerPagina}
              etiquetaElemento="velas"
            />
          </>
        ) : null}
      </section>
    </div>
  )
}
