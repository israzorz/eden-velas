import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Package, ReceiptText } from 'lucide-react'
import { DisposicionPersonal } from '../componentes/personal/DisposicionPersonal'
import { ContextoCarritoVenta } from '../contexto/contextoCarritoVenta'
import { puede } from '../configuracion/permisos'
import { useAutenticacion } from '../hooks/useAutenticacion'

export function DisposicionVendedora() {
  const { usuario } = useAutenticacion()
  const rol = usuario?.role ?? 'seller'
  const esPropietaria = puede(rol, 'admin.panel')
  const [carritoAbierto, establecerCarritoAbierto] = useState(false)
  const [cantidadCarrito, establecerCantidadCarrito] = useState(0)
  const ubicacion = useLocation()
  const navegar = useNavigate()

  function abrirOCerrarCarrito() {
    if (ubicacion.pathname !== '/vendedora/registrar-venta') {
      establecerCarritoAbierto(true)
      navegar('/vendedora/registrar-venta')
      return
    }
    establecerCarritoAbierto((abierto) => !abierto)
  }

  const navegacion = [
    {
      ruta: '/vendedora/ventas',
      etiqueta: 'Mis ventas de hoy',
      icono: <ReceiptText size={18} />,
    },
    ...(puede(rol, 'inventory.view')
      ? [
          {
            ruta: '/vendedora/inventario',
            etiqueta: 'Existencias',
            icono: <Package size={18} />,
          },
        ]
      : []),
    ...(esPropietaria
      ? [
          {
            ruta: '/admin',
            etiqueta: 'Panel de administración',
            icono: <LayoutDashboard size={18} />,
          },
        ]
      : []),
  ]

  return (
    <ContextoCarritoVenta.Provider value={{
      cerrarCarrito: () => establecerCarritoAbierto(false),
      carritoAbierto,
      cantidadCarrito,
      establecerCantidadCarrito,
    }}>
      <DisposicionPersonal
        navegacion={navegacion}
        etiquetaRol={esPropietaria ? 'Dueña · modo vendedora' : 'Vendedora'}
        alAbrirCarrito={abrirOCerrarCarrito}
        carritoAbierto={carritoAbierto}
        cantidadCarrito={cantidadCarrito}
      />
    </ContextoCarritoVenta.Provider>
  )
}
