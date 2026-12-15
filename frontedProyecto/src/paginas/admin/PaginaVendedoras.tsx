import {
  LockOpen,
  Pencil,
  Plus,
  Search,
  Trash2,
  UserCheck,
  UserX,
  Users,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { ModalFormularioVendedora } from '../../componentes/admin/ModalFormularioVendedora'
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
import { servicioVendedoras, aErrorServicio } from '../../servicios'
import type { Paginado, UsuarioDTO, EstadoCuentaUsuario } from '../../tipos'
import { formatearFechaCorta } from '../../utilidades/formato'

type AccionConfirmacion =
  | { tipo: 'toggle'; vendedora: UsuarioDTO }
  | { tipo: 'delete'; vendedora: UsuarioDTO }
  | { tipo: 'status'; vendedora: UsuarioDTO; estado: EstadoCuentaUsuario }
  | { tipo: 'unlock'; vendedora: UsuarioDTO }

type FiltroEstado = 'all' | EstadoCuentaUsuario

function iniciales(nombre: string): string {
  return nombre
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte.charAt(0).toUpperCase())
    .join('')
}

function estaBloqueada(vendedora: UsuarioDTO): boolean {
  return Boolean(vendedora.lockedUntil && Date.parse(vendedora.lockedUntil) > Date.now())
}

const TAMANO_PAGINA = 10

export function PaginaVendedoras() {
  useTituloDocumento('Vendedoras')
  const [busqueda, establecerBusqueda] = useState('')
  const [filtroEstado, establecerFiltroEstado] = useState<FiltroEstado>('all')
  const [pagina, establecerPagina] = useState(1)
  const [resultado, establecerResultado] = useState<Paginado<UsuarioDTO> | null>(null)
  const [cargando, establecerCargando] = useState(true)
  const [error, establecerError] = useState<string | null>(null)
  const [claveRecarga, establecerClaveRecarga] = useState(0)
  const [formularioAbierto, establecerFormularioAbierto] = useState(false)
  const [editando, establecerEditando] = useState<UsuarioDTO | null>(null)
  const [exito, establecerExito] = useState<string | null>(null)
  const [errorAccion, establecerErrorAccion] = useState<string | null>(null)
  const [accionConfirmacion, establecerAccionConfirmacion] = useState<AccionConfirmacion | null>(null)
  const [cargandoAccion, establecerCargandoAccion] = useState(false)

  useEffect(() => {
    let activo = true
    establecerCargando(true)
    establecerError(null)
    servicioVendedoras
      .listar({
        search: busqueda.trim() || undefined,
        status: filtroEstado === 'all' ? undefined : filtroEstado,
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
  }, [busqueda, filtroEstado, pagina, claveRecarga])

  const cantidadPendientes = resultado?.items.filter((elemento) => elemento.status === 'pending').length ?? 0

  function abrirCreacion() {
    establecerEditando(null)
    establecerExito(null)
    establecerErrorAccion(null)
    establecerFormularioAbierto(true)
  }

  function abrirEdicion(vendedora: UsuarioDTO) {
    establecerEditando(vendedora)
    establecerExito(null)
    establecerErrorAccion(null)
    establecerFormularioAbierto(true)
  }

  async function ejecutarConfirmacion() {
    if (!accionConfirmacion) return
    establecerCargandoAccion(true)
    establecerErrorAccion(null)
    try {
      if (accionConfirmacion.tipo === 'toggle') {
        const siguienteActivo = !accionConfirmacion.vendedora.active
        await servicioVendedoras.establecerActivo(accionConfirmacion.vendedora.id, siguienteActivo)
        establecerExito(
          siguienteActivo
            ? `${accionConfirmacion.vendedora.fullName} puede volver a iniciar sesión.`
            : `${accionConfirmacion.vendedora.fullName} fue desactivada y ya no puede iniciar sesión.`,
        )
      } else if (accionConfirmacion.tipo === 'status') {
        await servicioVendedoras.establecerEstado(accionConfirmacion.vendedora.id, accionConfirmacion.estado)
        establecerExito(
          accionConfirmacion.estado === 'approved'
            ? `${accionConfirmacion.vendedora.fullName} fue aprobada: ya puede iniciar sesión.`
            : `${accionConfirmacion.vendedora.fullName} fue rechazada y no podrá iniciar sesión.`,
        )
      } else if (accionConfirmacion.tipo === 'unlock') {
        await servicioVendedoras.desbloquear(accionConfirmacion.vendedora.id)
        establecerExito(
          `Se levantó el bloqueo de ${accionConfirmacion.vendedora.fullName}: ya puede intentar iniciar sesión.`,
        )
      } else {
        await servicioVendedoras.eliminar(accionConfirmacion.vendedora.id)
        establecerExito(`${accionConfirmacion.vendedora.fullName} fue eliminada del equipo.`)
      }
      establecerAccionConfirmacion(null)
      establecerClaveRecarga((clave) => clave + 1)
    } catch (causa) {
      establecerErrorAccion(aErrorServicio(causa).message)
    } finally {
      establecerCargandoAccion(false)
    }
  }

  const tituloConfirmacion = accionConfirmacion
    ? accionConfirmacion.tipo === 'delete'
      ? `¿Eliminar a ${accionConfirmacion.vendedora.fullName}?`
      : accionConfirmacion.tipo === 'unlock'
        ? `¿Desbloquear a ${accionConfirmacion.vendedora.fullName}?`
        : accionConfirmacion.tipo === 'status'
          ? accionConfirmacion.estado === 'approved'
            ? `¿Aprobar a ${accionConfirmacion.vendedora.fullName}?`
            : `¿Rechazar a ${accionConfirmacion.vendedora.fullName}?`
          : accionConfirmacion.vendedora.active
            ? `¿Desactivar a ${accionConfirmacion.vendedora.fullName}?`
            : `¿Reactivar a ${accionConfirmacion.vendedora.fullName}?`
    : ''

  const mensajeConfirmacion = accionConfirmacion
    ? accionConfirmacion.tipo === 'delete'
      ? 'Se eliminará su cuenta de acceso. Las ventas anteriores se conservan con su nombre, pero la vendedora ya no podrá iniciar sesión. Esta acción no se puede deshacer.'
      : accionConfirmacion.tipo === 'unlock'
        ? 'Se levantará el bloqueo por intentos fallidos y podrá volver a intentar iniciar sesión de inmediato.'
        : accionConfirmacion.tipo === 'status'
          ? accionConfirmacion.estado === 'approved'
            ? 'La cuenta pasará a estar aprobada y la vendedora podrá iniciar sesión con su clave.'
            : 'La cuenta quedará rechazada: no podrá iniciar sesión hasta que la vuelvas a aprobar.'
          : accionConfirmacion.vendedora.active
            ? 'No podrá iniciar sesión ni registrar ventas hasta que vuelvas a activar su cuenta. Su historial se conserva.'
            : 'Volverá a tener acceso al panel de vendedora con su misma clave.'
    : ''

  const etiquetaConfirmacion = accionConfirmacion
    ? accionConfirmacion.tipo === 'delete'
      ? 'Eliminar cuenta'
      : accionConfirmacion.tipo === 'unlock'
        ? 'Desbloquear'
        : accionConfirmacion.tipo === 'status'
          ? accionConfirmacion.estado === 'approved'
            ? 'Aprobar'
            : 'Rechazar'
          : accionConfirmacion.vendedora.active
            ? 'Desactivar'
            : 'Reactivar'
    : 'Confirmar'

  const tonoConfirmacion =
    accionConfirmacion?.tipo === 'delete' ||
    accionConfirmacion?.tipo === 'unlock' ||
    (accionConfirmacion?.tipo === 'status' && accionConfirmacion.estado === 'rejected') ||
    (accionConfirmacion?.tipo === 'toggle' && accionConfirmacion.vendedora.active)
      ? 'danger'
      : 'primary'

  return (
    <div className="staff-page">
      <header className="page-heading">
        <div>
          <p className="eyebrow">Equipo</p>
          <h1>Vendedoras</h1>
          <p className="page-heading__lead">
            Aprueba o rechaza las cuentas pendientes, crea accesos, actualiza sus datos,
            desbloquea cuentas y desactiva usuarios sin perder el historial de ventas.
          </p>
        </div>
        <Boton variante="primary" onClick={abrirCreacion} icono={<Plus size={16} />}>
          Nueva vendedora
        </Boton>
      </header>

      {exito ? <AlertaEnLinea tono="success">{exito}</AlertaEnLinea> : null}
      {errorAccion ? <AlertaEnLinea tono="error">{errorAccion}</AlertaEnLinea> : null}

      <section className="panel" aria-labelledby="sellers-list-title">
        <div className="panel__header panel__header--filters">
          <div>
            <h2 id="sellers-list-title">Equipo de la tienda</h2>
            <p>
              Una cuenta pendiente no puede iniciar sesión hasta que la apruebes. Una cuenta
              desactivada tampoco.
            </p>
          </div>
          <div className="catalog-admin-filters">
            <Campo etiqueta="Buscar vendedora" htmlFor="seller-search">
              <div className="search-input">
                <Search size={16} aria-hidden="true" />
                <input
                  id="seller-search"
                  type="search"
                  className="input"
                  placeholder="Nombre o usuario…"
                  value={busqueda}
                  onChange={(evento) => {
                    establecerBusqueda(evento.target.value)
                    establecerPagina(1)
                  }}
                />
              </div>
            </Campo>
            <Campo etiqueta="Estado de cuenta" htmlFor="seller-status">
              <select
                id="seller-status"
                className="select"
                value={filtroEstado}
                onChange={(evento) => {
                  establecerFiltroEstado(evento.target.value as FiltroEstado)
                  establecerPagina(1)
                }}
              >
                <option value="all">Todas</option>
                <option value="pending">Pendientes</option>
                <option value="approved">Aprobadas</option>
                <option value="rejected">Rechazadas</option>
              </select>
            </Campo>
          </div>
        </div>

        {cantidadPendientes > 0 ? (
          <AlertaEnLinea tono="warning">
            Hay {cantidadPendientes} {cantidadPendientes === 1 ? 'solicitud' : 'solicitudes'} pendiente
            {cantidadPendientes === 1 ? '' : 's'} de aprobación.
          </AlertaEnLinea>
        ) : null}

        {cargando && !resultado ? <EstadoCarga etiqueta="Cargando vendedoras…" /> : null}

        {!cargando && error ? (
          <EstadoError mensaje={error} alReintentar={() => establecerClaveRecarga((clave) => clave + 1)} />
        ) : null}

        {!cargando && !error && resultado && resultado.items.length === 0 ? (
          <EstadoVacio
            titulo={busqueda ? 'No encontramos esa vendedora' : 'Todavía no hay vendedoras'}
            descripcion={
              busqueda
                ? 'Prueba con otro nombre o usuario.'
                : 'Crea la primera cuenta para que el equipo pueda registrar ventas.'
            }
            icono={<Users size={22} />}
            accion={
              <Boton variante="primary" onClick={abrirCreacion} icono={<Plus size={15} />}>
                Nueva vendedora
              </Boton>
            }
          />
        ) : null}

        {!cargando && !error && resultado && resultado.items.length > 0 ? (
          <>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">Vendedora</th>
                    <th scope="col">Usuario</th>
                    <th scope="col">Estado</th>
                    <th scope="col">Alta</th>
                    <th scope="col" className="table-actions-head">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {resultado.items.map((vendedora) => {
                    const bloqueada = estaBloqueada(vendedora)
                    return (
                      <tr key={vendedora.id}>
                        <td>
                          <div className="table-person">
                            <span className="avatar avatar--sm" aria-hidden="true">
                              {iniciales(vendedora.fullName)}
                            </span>
                            <div>
                              <strong>{vendedora.fullName}</strong>
                              <span className="table-subtext">{vendedora.email}</span>
                            </div>
                          </div>
                        </td>
                        <td>
                          <code className="inline-code">@{vendedora.username}</code>
                        </td>
                        <td>
                          <div className="seller-status-cell">
                            {vendedora.status === 'pending' ? (
                              <Etiqueta tono="warning">Pendiente</Etiqueta>
                            ) : vendedora.status === 'rejected' ? (
                              <Etiqueta tono="danger">Rechazada</Etiqueta>
                            ) : vendedora.active ? (
                              <Etiqueta tono="success">Activa</Etiqueta>
                            ) : (
                              <Etiqueta tono="neutral">Desactivada</Etiqueta>
                            )}
                            {bloqueada ? <Etiqueta tono="danger">Bloqueada</Etiqueta> : null}
                          </div>
                        </td>
                        <td>{formatearFechaCorta(vendedora.createdAt)}</td>
                        <td>
                          <div className="table-actions">
                            {vendedora.status === 'pending' ? (
                              <>
                                <button
                                  type="button"
                                  className="icon-button icon-button--sm"
                                  onClick={() => {
                                    establecerErrorAccion(null)
                                    establecerExito(null)
                                    establecerAccionConfirmacion({
                                      tipo: 'status',
                                      vendedora,
                                      estado: 'approved',
                                    })
                                  }}
                                  aria-label={`Aprobar a ${vendedora.fullName}`}
                                  title="Aprobar cuenta"
                                >
                                  <UserCheck size={15} aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  className="icon-button icon-button--sm icon-button--danger"
                                  onClick={() => {
                                    establecerErrorAccion(null)
                                    establecerExito(null)
                                    establecerAccionConfirmacion({
                                      tipo: 'status',
                                      vendedora,
                                      estado: 'rejected',
                                    })
                                  }}
                                  aria-label={`Rechazar a ${vendedora.fullName}`}
                                  title="Rechazar cuenta"
                                >
                                  <UserX size={15} aria-hidden="true" />
                                </button>
                              </>
                            ) : null}

                            <button
                              type="button"
                              className="icon-button icon-button--sm"
                              onClick={() => abrirEdicion(vendedora)}
                              aria-label={`Editar a ${vendedora.fullName}`}
                              title="Editar"
                            >
                              <Pencil size={15} aria-hidden="true" />
                            </button>

                            {bloqueada ? (
                              <button
                                type="button"
                                className="icon-button icon-button--sm icon-button--gold"
                                onClick={() => {
                                  establecerErrorAccion(null)
                                  establecerExito(null)
                                  establecerAccionConfirmacion({ tipo: 'unlock', vendedora })
                                }}
                                aria-label={`Desbloquear a ${vendedora.fullName}`}
                                title="Desbloquear cuenta"
                              >
                                <LockOpen size={15} aria-hidden="true" />
                              </button>
                            ) : null}

                            <button
                              type="button"
                              className="icon-button icon-button--sm"
                              onClick={() => {
                                establecerErrorAccion(null)
                                establecerExito(null)
                                establecerAccionConfirmacion({ tipo: 'toggle', vendedora })
                              }}
                              aria-label={
                                vendedora.active
                                  ? `Desactivar a ${vendedora.fullName}`
                                  : `Reactivar a ${vendedora.fullName}`
                              }
                              title={vendedora.active ? 'Desactivar' : 'Reactivar'}
                            >
                              {vendedora.active ? (
                                <UserX size={15} aria-hidden="true" />
                              ) : (
                                <UserCheck size={15} aria-hidden="true" />
                              )}
                            </button>

                            <button
                              type="button"
                              className="icon-button icon-button--sm icon-button--danger"
                              onClick={() => {
                                establecerErrorAccion(null)
                                establecerExito(null)
                                establecerAccionConfirmacion({ tipo: 'delete', vendedora })
                              }}
                              aria-label={`Eliminar a ${vendedora.fullName}`}
                              title="Eliminar"
                            >
                              <Trash2 size={15} aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <Paginacion
              pagina={resultado.page}
              tamanoPagina={resultado.pageSize}
              total={resultado.total}
              totalPaginas={resultado.totalPages}
              alCambiarPagina={establecerPagina}
              etiquetaElemento="vendedoras"
            />
          </>
        ) : null}
      </section>

      <ModalFormularioVendedora
        abierto={formularioAbierto}
        vendedora={editando}
        alCerrar={() => establecerFormularioAbierto(false)}
        alGuardar={(mensaje) => {
          establecerExito(mensaje)
          establecerClaveRecarga((clave) => clave + 1)
        }}
      />

      <DialogoConfirmacion
        abierto={accionConfirmacion !== null}
        titulo={tituloConfirmacion}
        mensaje={mensajeConfirmacion}
        etiquetaConfirmar={etiquetaConfirmacion}
        tono={tonoConfirmacion}
        cargando={cargandoAccion}
        alConfirmar={ejecutarConfirmacion}
        alCerrar={() => {
          if (!cargandoAccion) establecerAccionConfirmacion(null)
        }}
      />
    </div>
  )
}
