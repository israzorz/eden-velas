import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { CargadorPagina } from '../interfaz/Estados'
import { inicioPorRol } from '../../configuracion/rutas'
import { puede, type Permiso } from '../../configuracion/permisos'
import { useAutenticacion } from '../../hooks/useAutenticacion'

/**
 * Guard de rutas basado en permisos centralizados (src/configuracion/permisos.ts),
 * no en comparaciones de roles dispersas.
 */
export function RequiereAutenticacion({
  permiso,
  children,
}: {
  permiso: Permiso
  children: ReactNode
}) {
  const { usuario, estado } = useAutenticacion()
  const ubicacion = useLocation()

  if (estado === 'cargando') {
    return <CargadorPagina etiqueta="Verificando tu acceso…" />
  }

  if (!usuario) {
    return (
      <Navigate
        to="/acceso"
        replace
        state={{ origen: `${ubicacion.pathname}${ubicacion.search}` }}
      />
    )
  }

  if (!puede(usuario.role, permiso)) {
    return <Navigate to={inicioPorRol(usuario.role)} replace />
  }

  return <>{children}</>
}
