import { useContext } from 'react'
import { ContextoAutenticacion, type ValorContextoAutenticacion } from '../contexto/contextoAutenticacion'

export function useAutenticacion(): ValorContextoAutenticacion {
  const contexto = useContext(ContextoAutenticacion)
  if (!contexto) {
    throw new Error('useAutenticacion debe usarse dentro de <ProveedorAutenticacion>.')
  }
  return {
    ...contexto,
    intentosRestantes: contexto.usuario?.failedAttempts !== undefined ? 3 - contexto.usuario.failedAttempts : 3,
    bloqueadoHasta: contexto.usuario?.lockedUntil ?? null,
  }
}
