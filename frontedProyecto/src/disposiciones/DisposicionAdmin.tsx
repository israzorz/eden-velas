import {
  BarChart3,
  Flame,
  LayoutDashboard,
  Package,
  ReceiptText,
  ShieldCheck,
  ShoppingBag,
  Users,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { DisposicionPersonal } from '../componentes/personal/DisposicionPersonal'
import { puede, type Permiso } from '../configuracion/permisos'
import { useAutenticacion } from '../hooks/useAutenticacion'

interface ElementoNavegacion {
  ruta: string
  etiqueta: string
  icono: ReactNode
  fin?: boolean
  permiso: Permiso
}

const NAVEGACION: ElementoNavegacion[] = [
  {
    ruta: '/admin',
    etiqueta: 'Dashboard',
    icono: <LayoutDashboard size={18} />,
    fin: true,
    permiso: 'reports.view',
  },
  {
    ruta: '/vendedora/registrar-venta',
    etiqueta: 'Registrar venta',
    icono: <ShoppingBag size={18} />,
    permiso: 'sales.register',
  },
  {
    ruta: '/admin/ventas',
    etiqueta: 'Historial de ventas',
    icono: <ReceiptText size={18} />,
    permiso: 'sales.viewAll',
  },
  {
    ruta: '/admin/velas',
    etiqueta: 'Velas e inventario',
    icono: <Flame size={18} />,
    permiso: 'candles.manage',
  },
  {
    ruta: '/admin/inventario',
    etiqueta: 'Inventario',
    icono: <Package size={18} />,
    permiso: 'inventory.manage',
  },
  {
    ruta: '/admin/vendedoras',
    etiqueta: 'Vendedoras',
    icono: <Users size={18} />,
    permiso: 'sellers.manage',
  },
  {
    ruta: '/admin/accesos',
    etiqueta: 'Accesos',
    icono: <ShieldCheck size={18} />,
    permiso: 'accessLogs.view',
  },
  {
    ruta: '/admin/reportes',
    etiqueta: 'Reportes',
    icono: <BarChart3 size={18} />,
    permiso: 'reports.view',
  },
]

export function DisposicionAdmin() {
  const { usuario } = useAutenticacion()
  const navegacion = NAVEGACION.filter((elemento) => usuario && puede(usuario.role, elemento.permiso)).map(
    ({ permiso: _permiso, ...elemento }) => elemento,
  )

  return <DisposicionPersonal navegacion={navegacion} etiquetaRol="Dueña · administración" />
}
