import { createContext } from 'react'

export interface ValorContextoCarritoVenta {
  cerrarCarrito: () => void
  carritoAbierto: boolean
  cantidadCarrito: number
  establecerCantidadCarrito: (cantidad: number) => void
}

export const ContextoCarritoVenta = createContext<ValorContextoCarritoVenta | null>(null)
