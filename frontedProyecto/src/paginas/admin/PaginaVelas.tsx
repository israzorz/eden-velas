import {
  PackagePlus,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { ModalFormularioVela } from '../../componentes/admin/ModalFormularioVela'
import { ModalAjustarStock } from '../../componentes/admin/ModalAjustarStock'
import { IlustracionVela } from '../../componentes/catalogo/IlustracionVela'
import EtiquetaStock from '../../componentes/catalogo/EtiquetaStock'
import { Etiqueta } from '../../componentes/interfaz/Etiqueta'
import { Boton } from '../../componentes/interfaz/Boton'
import { DialogoConfirmacion } from '../../componentes/interfaz/DialogoConfirmacion'
import { Campo } from '../../componentes/interfaz/Campo'
import { Paginacion } from '../../componentes/interfaz/Paginacion'
import {
  EstadoVacio,
  EstadoError,
  AlertaEnLinea,
  EstadoCarga,
} from '../../componentes/interfaz/Estados'
import { useTituloDocumento } from '../../hooks/useTituloDocumento'
import { servicioVelas, aErrorServicio } from '../../servicios'
import {
  CATEGORIAS_VELA,
  type CategoriaVela,
  type VelaDTO,
  type Paginado,
  type EntradaActualizarVela,
} from '../../tipos'
import { formatearMoneda } from '../../utilidades/formato'
import { combinarClases } from '../../utilidades/varios'

type FiltroEstado = 'all' | 'active' | 'inactive' | 'deleted'

const TAMANO_PAGINA = 10

export function PaginaVelas() {
  useTituloDocumento('Velas e inventario')
  const [busqueda, establecerBusqueda] = useState('')
  const [estado, establecerEstado] = useState<FiltroEstado>('all')
  const [categoria, establecerCategoria] = useState<CategoriaVela | ''>('')
  const [pagina, establecerPagina] = useState(1)
  const [resultado, establecerResultado] = useState<Paginado<VelaDTO> | null>(null)
  const [cargando, establecerCargando] = useState(true)
  const [error, establecerError] = useState<string | null>(null)
  const [claveRecarga, establecerClaveRecarga] = useState(0)
  const [formularioAbierto, establecerFormularioAbierto] = useState(false)
  const [editando, establecerEditando] = useState<VelaDTO | null>(null)
  const [velaStock, establecerVelaStock] = useState<VelaDTO | null>(null)
  const [exito, establecerExito] = useState<string | null>(null)
  const [errorAccion, establecerErrorAccion] = useState<string | null>(null)
  const [confirmarEliminar, establecerConfirmarEliminar] = useState<VelaDTO | null>(null)
  const [eliminando, establecerEliminando] = useState(false)
  const [idAlternando, establecerIdAlternando] = useState<string | null>(null)

  useEffect(() => {
    let activo = true
    establecerCargando(true)
    establecerError(null)
    servicioVelas
      .listar({
        search: busqueda.trim() || undefined,
        category: categoria || undefined,
        active: estado === 'active' ? true : estado === 'inactive' ? false : undefined,
        deleted: estado === 'deleted' ? true : undefined,
        page: pagina,
        pageSize: TAMANO_PAGINA,
        sort: 'newest',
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
  }, [busqueda, estado, categoria, pagina, claveRecarga])

  const tieneFiltros = busqueda !== '' || estado !== 'all' || categoria !== ''

  function limpiarFiltros() {
    establecerBusqueda('')
    establecerEstado('all')
    establecerCategoria('')
    establecerPagina(1)
  }

  function abrirCreacion() {
    establecerEditando(null)
    establecerExito(null)
    establecerErrorAccion(null)
    establecerFormularioAbierto(true)
  }

  function abrirEdicion(vela: VelaDTO) {
    establecerEditando(vela)
    establecerExito(null)
    establecerErrorAccion(null)
    establecerFormularioAbierto(true)
  }

  async function alternarCampo(vela: VelaDTO, campo: 'featured' | 'active') {
    establecerIdAlternando(vela.id)
    establecerErrorAccion(null)
    establecerExito(null)
    const cambios: EntradaActualizarVela =
      campo === 'featured'
        ? { featured: !vela.featured }
        : { active: !vela.active }
    try {
      await servicioVelas.actualizar(vela.id, cambios)
      establecerExito(
        campo === 'featured'
          ? `"${vela.name}" ${vela.featured ? 'ya no está destacada' : 'ahora está destacada'}.`
          : `"${vela.name}" ${vela.active ? 'fue desactivada del catálogo' : 'volvió al catálogo público'}.`,
      )
      establecerClaveRecarga((clave) => clave + 1)
    } catch (causa) {
      establecerErrorAccion(aErrorServicio(causa).message)
    } finally {
      establecerIdAlternando(null)
    }
  }

  async function manejarEliminar() {
    if (!confirmarEliminar) return
    establecerEliminando(true)
    establecerErrorAccion(null)
    try {
      await servicioVelas.eliminar(confirmarEliminar.id)
      establecerExito(
        `"${confirmarEliminar.name}" quedó eliminada del catálogo. Puedes restaurarla desde el filtro "Eliminadas".`,
      )
      establecerConfirmarEliminar(null)
      establecerClaveRecarga((clave) => clave + 1)
    } catch (causa) {
      establecerErrorAccion(aErrorServicio(causa).message)
    } finally {
      establecerEliminando(false)
    }
  }

  async function manejarRestauracion(vela: VelaDTO) {
    establecerIdAlternando(vela.id)
    establecerErrorAccion(null)
    establecerExito(null)
    try {
      await servicioVelas.restaurar(vela.id)
      establecerExito(`"${vela.name}" volvió al catálogo activo.`)
      establecerClaveRecarga((clave) => clave + 1)
    } catch (causa) {
      establecerErrorAccion(aErrorServicio(causa).message)
    } finally {
      establecerIdAlternando(null)
    }
  }

  return (
    <div className="staff-page">
      <header className="page-heading">
        <div>
          <p className="eyebrow">Catálogo e inventario</p>
          <h1>Velas</h1>
          <p className="page-heading__lead">
            Crea y edita velas, marca destacadas, activa o desactiva su publicación y ajusta el
            stock con un motivo.
          </p>
        </div>
        <Boton variante="primary" onClick={abrirCreacion} icono={<Plus size={16} />}>
          Nueva vela
        </Boton>
      </header>

      {exito ? <AlertaEnLinea tono="success">{exito}</AlertaEnLinea> : null}
      {errorAccion ? <AlertaEnLinea tono="error">{errorAccion}</AlertaEnLinea> : null}

      <section className="panel" aria-labelledby="candles-list-title">
        <div className="panel__header panel__header--filters">
          <div>
            <h2 id="candles-list-title">Inventario del catálogo</h2>
            <p>Las velas inactivas no aparecen en la tienda pública.</p>
          </div>
          <div className="catalog-admin-filters">
            <Campo etiqueta="Buscar" htmlFor="candle-search">
              <div className="search-input">
                <Search size={16} aria-hidden="true" />
                <input
                  id="candle-search"
                  type="search"
                  className="input"
                  placeholder="Nombre, aroma, nota…"
                  value={busqueda}
                  onChange={(evento) => {
                    establecerBusqueda(evento.target.value)
                    establecerPagina(1)
                  }}
                />
              </div>
            </Campo>
            <Campo etiqueta="Estado" htmlFor="candle-status">
              <select
                id="candle-status"
                className="select"
                value={estado}
                onChange={(evento) => {
                  establecerEstado(evento.target.value as FiltroEstado)
                  establecerPagina(1)
                }}
              >
                <option value="all">Todas</option>
                <option value="active">Activas</option>
                <option value="inactive">Inactivas</option>
                <option value="deleted">Eliminadas</option>
              </select>
            </Campo>
            <Campo etiqueta="Categoría" htmlFor="candle-category-filter">
              <select
                id="candle-category-filter"
                className="select"
                value={categoria}
                onChange={(evento) => {
                  establecerCategoria(evento.target.value as CategoriaVela | '')
                  establecerPagina(1)
                }}
              >
                <option value="">Todas</option>
                {CATEGORIAS_VELA.map((elemento) => (
                  <option key={elemento} value={elemento}>
                    {elemento}
                  </option>
                ))}
              </select>
            </Campo>
            {tieneFiltros ? (
              <Boton
                variante="ghost"
                tamano="sm"
                onClick={limpiarFiltros}
                icono={<X size={14} />}
                className="catalog-admin-filters__clear"
              >
                Limpiar
              </Boton>
            ) : null}
          </div>
        </div>

        {cargando && !resultado ? <EstadoCarga etiqueta="Cargando inventario…" /> : null}

        {!cargando && error ? (
          <EstadoError mensaje={error} alReintentar={() => establecerClaveRecarga((clave) => clave + 1)} />
        ) : null}

        {!cargando && !error && resultado && resultado.items.length === 0 ? (
          <EstadoVacio
            titulo={tieneFiltros ? 'No encontramos velas con esos filtros' : 'El catálogo está vacío'}
            descripcion={
              tieneFiltros
                ? 'Prueba con otra búsqueda o limpia los filtros.'
                : 'Crea la primera vela para que aparezca en la tienda.'
            }
            accion={
              tieneFiltros ? (
                <Boton variante="primary" onClick={limpiarFiltros}>
                  Limpiar filtros
                </Boton>
              ) : (
                <Boton variante="primary" onClick={abrirCreacion} icono={<Plus size={15} />}>
                  Nueva vela
                </Boton>
              )
            }
          />
        ) : null}

        {!cargando && !error && resultado && resultado.items.length > 0 ? (
          <>
            <div className="table-wrap">
              <table className="data-table data-table--candles">
                <thead>
                  <tr>
                    <th scope="col">Vela</th>
                    <th scope="col">Categoría</th>
                    <th scope="col">Precio</th>
                    <th scope="col">Stock</th>
                    <th scope="col">Destacada</th>
                    <th scope="col">Estado</th>
                    <th scope="col" className="table-actions-head">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {resultado.items.map((vela) => (
                    <tr key={vela.id} className={combinarClases(!vela.active && 'is-muted')}>
                      <td>
                        <div className="table-product">
                          <span
                            className="table-thumb"
                            style={{ background: `${vela.color}40` }}
                          >
                            {vela.imageUrl ? (
                              <img
                                className="table-thumb__img"
                                src={vela.imageUrl}
                                alt={`Foto de ${vela.name}`}
                              />
                            ) : (
                              <IlustracionVela
                                ilustracion={vela.illustration}
                                color={vela.color}
                              />
                            )}
                          </span>
                          <div>
                            <strong>{vela.name}</strong>
                            <span className="table-subtext">{vela.aroma}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <Etiqueta tono="neutral">{vela.category}</Etiqueta>
                      </td>
                      <td className="table-number">{formatearMoneda(vela.price)}</td>
                      <td>
                        <EtiquetaStock existencias={vela.stock} stockMinimo={vela.minStock} />
                      </td>
                      <td>
                        <button
                          type="button"
                          className={combinarClases(
                            'icon-button icon-button--sm',
                            vela.featured && 'icon-button--gold',
                          )}
                          onClick={() => alternarCampo(vela, 'featured')}
                          aria-pressed={vela.featured}
                          aria-label={
                            vela.featured
                              ? `Quitar de destacadas a ${vela.name}`
                              : `Destacar a ${vela.name}`
                          }
                          title={
                            vela.deletedAt
                              ? 'La vela está eliminada'
                              : !vela.active
                                ? 'Activa la vela para poder destacarla'
                                : vela.featured
                                  ? 'Quitar de destacadas'
                                  : 'Destacar'
                          }
                          disabled={idAlternando === vela.id || Boolean(vela.deletedAt) || !vela.active}
                        >
                          <Star
                            size={15}
                            fill={vela.featured ? 'currentColor' : 'none'}
                            aria-hidden="true"
                          />
                        </button>
                      </td>
                      <td>
                        {vela.deletedAt ? (
                          <Etiqueta tono="neutral">Eliminada</Etiqueta>
                        ) : (
                          <button
                            type="button"
                            className={combinarClases('switch', vela.active && 'is-on')}
                            role="switch"
                            aria-checked={vela.active}
                            aria-label={`${vela.active ? 'Desactivar' : 'Activar'} ${vela.name}`}
                            onClick={() => alternarCampo(vela, 'active')}
                            disabled={idAlternando === vela.id}
                          >
                            <span className="switch__thumb" />
                          </button>
                        )}
                      </td>
                      <td>
                        <div className="table-actions">
                          {vela.deletedAt ? (
                            <button
                              type="button"
                              className="icon-button icon-button--sm"
                              onClick={() => manejarRestauracion(vela)}
                              aria-label={`Restaurar ${vela.name}`}
                              title="Restaurar"
                              disabled={idAlternando === vela.id}
                            >
                              <RotateCcw size={15} aria-hidden="true" />
                            </button>
                          ) : null}
                          <button
                            type="button"
                            className="icon-button icon-button--sm"
                            onClick={() => abrirEdicion(vela)}
                            aria-label={`Editar ${vela.name}`}
                            title="Editar"
                          >
                            <Pencil size={15} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="icon-button icon-button--sm"
                            onClick={() => {
                              establecerExito(null)
                              establecerErrorAccion(null)
                              establecerVelaStock(vela)
                            }}
                            aria-label={`Ajustar inventario de ${vela.name}`}
                            title="Ajustar inventario"
                            disabled={vela.deletedAt !== null}
                          >
                            <PackagePlus size={15} aria-hidden="true" />
                          </button>
                          {vela.deletedAt ? null : (
                            <button
                              type="button"
                              className="icon-button icon-button--sm icon-button--danger"
                              onClick={() => {
                                establecerExito(null)
                                establecerErrorAccion(null)
                                establecerConfirmarEliminar(vela)
                              }}
                              aria-label={`Eliminar ${vela.name}`}
                              title="Eliminar"
                            >
                              <Trash2 size={15} aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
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
      </section>

      <ModalFormularioVela
        abierto={formularioAbierto}
        vela={editando}
        alCerrar={() => establecerFormularioAbierto(false)}
        alGuardar={(mensaje) => {
          establecerExito(mensaje)
          establecerClaveRecarga((clave) => clave + 1)
        }}
      />

      <ModalAjustarStock
        abierto={velaStock !== null}
        vela={velaStock}
        alCerrar={() => establecerVelaStock(null)}
        alGuardar={(mensaje) => {
          establecerExito(mensaje)
          establecerClaveRecarga((clave) => clave + 1)
        }}
      />

      <DialogoConfirmacion
        abierto={confirmarEliminar !== null}
        titulo={`¿Eliminar "${confirmarEliminar?.name ?? 'esta vela'}"?`}
        mensaje="No se borra: la vela dejará de verse en el catálogo público y en la selección de ventas, pero sus ventas y su inventario se conservan. Puedes restaurarla cuando quieras desde el filtro “Eliminadas”."
        etiquetaConfirmar="Eliminar vela"
        cargando={eliminando}
        alConfirmar={manejarEliminar}
        alCerrar={() => {
          if (!eliminando) establecerConfirmarEliminar(null)
        }}
      />
    </div>
  )
}
