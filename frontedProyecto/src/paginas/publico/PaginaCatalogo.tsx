import { Search, SlidersHorizontal, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import TarjetaVela from '../../componentes/catalogo/TarjetaVela'
import { PortadaPagina } from '../../componentes/disposicion/PortadaPagina'
import { Boton } from '../../componentes/interfaz/Boton'
import { Campo } from '../../componentes/interfaz/Campo'
import { Paginacion } from '../../componentes/interfaz/Paginacion'
import { EsqueletoTarjeta, EstadoVacio, EstadoError } from '../../componentes/interfaz/Estados'
import { useTituloDocumento } from '../../hooks/useTituloDocumento'
import { servicioVelas, aErrorServicio } from '../../servicios'
import {
  CATEGORIAS_VELA,
  type CategoriaVela,
  type VelaDTO,
  type OrdenVela,
  type Paginado,
} from '../../tipos'

const OPCIONES_ORDEN: Array<{ valor: OrdenVela; etiqueta: string }> = [
  { valor: 'featured', etiqueta: 'Destacadas primero' },
  { valor: 'price-asc', etiqueta: 'Precio: menor a mayor' },
  { valor: 'price-desc', etiqueta: 'Precio: mayor a menor' },
  { valor: 'name-asc', etiqueta: 'Nombre: A – Z' },
  { valor: 'newest', etiqueta: 'Más recientes' },
]

const TAMANO_PAGINA = 9

export function PaginaCatalogo() {
  useTituloDocumento('Catálogo')
  const [busqueda, establecerBusqueda] = useState('')
  const [categoria, establecerCategoria] = useState<CategoriaVela | ''>('')
  const [aroma, establecerAroma] = useState('')
  const [orden, establecerOrden] = useState<OrdenVela>('featured')
  const [pagina, establecerPagina] = useState(1)
  const [resultado, establecerResultado] = useState<Paginado<VelaDTO> | null>(null)
  const [aromas, establecerAromas] = useState<string[]>([])
  const [cargando, establecerCargando] = useState(true)
  const [error, establecerError] = useState<string | null>(null)
  const [claveRecarga, establecerClaveRecarga] = useState(0)

  useEffect(() => {
    let activo = true
    servicioVelas
      .listarAromas()
      .then((elementos) => {
        if (activo) establecerAromas(elementos)
      })
      .catch(() => {
        if (activo) establecerAromas([])
      })
    return () => {
      activo = false
    }
  }, [])

  useEffect(() => {
    let activo = true
    establecerCargando(true)
    establecerError(null)
    servicioVelas
      .listar({
        search: busqueda.trim() || undefined,
        category: categoria || undefined,
        aroma: aroma || undefined,
        sort: orden,
        active: true,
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
  }, [busqueda, categoria, aroma, orden, pagina, claveRecarga])

  const tieneFiltros = busqueda !== '' || categoria !== '' || aroma !== '' || orden !== 'featured'

  function limpiarFiltros() {
    establecerBusqueda('')
    establecerCategoria('')
    establecerAroma('')
    establecerOrden('featured')
    establecerPagina(1)
  }

  return (
    <>
      <PortadaPagina
        antetitulo="Catálogo"
        titulo={
          <>
            Doce aromas para <em>tu casa</em>
          </>
        }
        descripcion="Velas de cera vegetal elaboradas en lotes pequeños. Filtra por categoría o aroma, busca tu nota favorita y ordena por precio. La compra se realiza en la feria o en el taller."
      />

      <section className="section section--catalog">
        <div className="container">
          <div className="catalog-toolbar">
            <div className="catalog-toolbar__heading">
              <span className="catalog-toolbar__icon" aria-hidden="true">
                <SlidersHorizontal size={18} />
              </span>
              <div>
                <h2>Filtrar el catálogo</h2>
                <p>Encuentra la vela para tu momento.</p>
              </div>
            </div>

            <div className="catalog-filters">
              <Campo etiqueta="Buscar" htmlFor="catalog-search">
                <div className="search-input">
                  <Search size={16} aria-hidden="true" />
                  <input
                    id="catalog-search"
                    type="search"
                    className="input"
                    placeholder="Lavanda, madera, cítrico…"
                    value={busqueda}
                    onChange={(evento) => {
                      establecerBusqueda(evento.target.value)
                      establecerPagina(1)
                    }}
                  />
                </div>
              </Campo>

              <Campo etiqueta="Categoría" htmlFor="catalog-category">
                <select
                  id="catalog-category"
                  className="select"
                  value={categoria}
                  onChange={(evento) => {
                    establecerCategoria(evento.target.value as CategoriaVela | '')
                    establecerPagina(1)
                  }}
                >
                  <option value="">Todas las categorías</option>
                  {CATEGORIAS_VELA.map((elemento) => (
                    <option key={elemento} value={elemento}>
                      {elemento}
                    </option>
                  ))}
                </select>
              </Campo>

              <Campo etiqueta="Aroma" htmlFor="catalog-aroma">
                <select
                  id="catalog-aroma"
                  className="select"
                  value={aroma}
                  onChange={(evento) => {
                    establecerAroma(evento.target.value)
                    establecerPagina(1)
                  }}
                >
                  <option value="">Todos los aromas</option>
                  {aromas.map((elemento) => (
                    <option key={elemento} value={elemento}>
                      {elemento}
                    </option>
                  ))}
                </select>
              </Campo>

              <Campo etiqueta="Ordenar por" htmlFor="catalog-sort">
                <select
                  id="catalog-sort"
                  className="select"
                  value={orden}
                  onChange={(evento) => {
                    establecerOrden(evento.target.value as OrdenVela)
                    establecerPagina(1)
                  }}
                >
                  {OPCIONES_ORDEN.map((opcion) => (
                    <option key={opcion.valor} value={opcion.valor}>
                      {opcion.etiqueta}
                    </option>
                  ))}
                </select>
              </Campo>
            </div>

            <div className="catalog-toolbar__footer">
              <p className="catalog-toolbar__count" aria-live="polite">
                {cargando
                  ? 'Buscando velas…'
                  : `${resultado?.total ?? 0} ${resultado?.total === 1 ? 'vela encontrada' : 'velas encontradas'}`}
              </p>
              {tieneFiltros ? (
                <Boton
                  variante="ghost"
                  tamano="sm"
                  onClick={limpiarFiltros}
                  icono={<X size={14} />}
                >
                  Limpiar filtros
                </Boton>
              ) : null}
            </div>
          </div>

          {cargando ? (
            <div className="catalog-grid catalog-grid--catalog" aria-hidden="true">
              {[0, 1, 2, 3, 4, 5].map((elemento) => (
                <EsqueletoTarjeta key={elemento} />
              ))}
            </div>
          ) : null}

          {!cargando && error ? (
            <EstadoError mensaje={error} alReintentar={() => establecerClaveRecarga((clave) => clave + 1)} />
          ) : null}

          {!cargando && !error && resultado && resultado.items.length === 0 ? (
            <EstadoVacio
              titulo="No encontramos velas con esos filtros"
              descripcion="Prueba con otra categoría, un aroma distinto o limpia los filtros para ver el catálogo completo."
              accion={
                <Boton variante="primary" onClick={limpiarFiltros}>
                  Ver todas las velas
                </Boton>
              }
            />
          ) : null}

          {!cargando && !error && resultado && resultado.items.length > 0 ? (
            <>
              <div className="catalog-grid catalog-grid--catalog">
                {resultado.items.map((vela) => (
                  <TarjetaVela key={vela.id} vela={vela} />
                ))}
              </div>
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

          <div className="catalog-note">
            <p>
              ¿Quieres olerlas antes de elegir? Te esperamos en la{' '}
              <Link to="/contacto">Feria de Alasitas, sector Litoral</Link>. También puedes
              conocer el taller de Munaypata con cita previa.
            </p>
          </div>
        </div>
      </section>
    </>
  )
}
