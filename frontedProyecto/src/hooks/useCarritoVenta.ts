import { useContext } from 'react'
import { ContextoCarritoVenta } from '../contexto/contextoCarritoVenta'

export function useCarritoVenta() {
  const contexto = useContext(ContextoCarritoVenta)
  if (!contexto) throw new Error('useCarritoVenta debe usarse dentro de la disposición de vendedora.')
  return contexto
}
