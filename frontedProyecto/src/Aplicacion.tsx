import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { RequiereAutenticacion } from './componentes/autenticacion/RequiereAutenticacion'
import { VolverArriba } from './componentes/disposicion/VolverArriba'
import { ProveedorAutenticacion } from './contexto/ProveedorAutenticacion'
import { DisposicionAdmin } from './disposiciones/DisposicionAdmin'
import { DisposicionPublica } from './disposiciones/DisposicionPublica'
import { DisposicionVendedora } from './disposiciones/DisposicionVendedora'
import { PaginaRegistrosAcceso } from './paginas/admin/PaginaRegistrosAcceso'
import { PaginaVelas } from './paginas/admin/PaginaVelas'
import { PaginaPanel } from './paginas/admin/PaginaPanel'
import { PaginaInventario } from './paginas/admin/PaginaInventario'
import { PaginaReportes } from './paginas/admin/PaginaReportes'
import { PaginaHistorialVentas } from './paginas/admin/PaginaHistorialVentas'
import { PaginaVendedoras } from './paginas/admin/PaginaVendedoras'
import { PaginaDetalleVela } from './paginas/publico/PaginaDetalleVela'
import { PaginaCatalogo } from './paginas/publico/PaginaCatalogo'
import { PaginaContacto } from './paginas/publico/PaginaContacto'
import { PaginaInicio } from './paginas/publico/PaginaInicio'
import { PaginaAcceso } from './paginas/publico/PaginaAcceso'
import { PaginaNoEncontrada } from './paginas/publico/PaginaNoEncontrada'
import { PaginaRecuperarContrasena } from './paginas/publico/PaginaRecuperarContrasena'
import { PaginaRegistro } from './paginas/publico/PaginaRegistro'
import { PaginaMisVentas } from './paginas/vendedora/PaginaMisVentas'
import { PaginaRegistrarVenta } from './paginas/vendedora/PaginaRegistrarVenta'
import { PaginaInventarioVendedora } from './paginas/vendedora/PaginaInventarioVendedora'

export default function Aplicacion() {
  return (
    <BrowserRouter>
      <ProveedorAutenticacion>
        <VolverArriba />
        <Routes>
          <Route element={<DisposicionPublica />}>
            <Route index element={<PaginaInicio />} />
            <Route path="catalogo" element={<PaginaCatalogo />} />
            <Route path="catalogo/:id" element={<PaginaDetalleVela />} />
            <Route path="contacto" element={<PaginaContacto />} />
            <Route path="*" element={<PaginaNoEncontrada />} />
          </Route>

          <Route path="acceso" element={<PaginaAcceso />} />
          <Route path="registro" element={<PaginaRegistro />} />
          <Route path="recuperar" element={<PaginaRecuperarContrasena />} />

          <Route
            path="vendedora"
            element={
              <RequiereAutenticacion permiso="sales.register">
                <DisposicionVendedora />
              </RequiereAutenticacion>
            }
          >
            <Route index element={<Navigate to="/vendedora/registrar-venta" replace />} />
            <Route path="registrar-venta" element={<PaginaRegistrarVenta />} />
            <Route path="ventas" element={<PaginaMisVentas />} />
            <Route path="inventario" element={<PaginaInventarioVendedora />} />
            <Route path="*" element={<PaginaNoEncontrada />} />
          </Route>

          <Route
            path="admin"
            element={
              <RequiereAutenticacion permiso="admin.panel">
                <DisposicionAdmin />
              </RequiereAutenticacion>
            }
          >
            <Route index element={<PaginaPanel />} />
            <Route path="vendedoras" element={<PaginaVendedoras />} />
            <Route path="velas" element={<PaginaVelas />} />
            <Route path="ventas" element={<PaginaHistorialVentas />} />
            <Route path="inventario" element={<PaginaInventario />} />
            <Route path="accesos" element={<PaginaRegistrosAcceso />} />
            <Route path="reportes" element={<PaginaReportes />} />
            <Route path="*" element={<PaginaNoEncontrada />} />
          </Route>
        </Routes>
      </ProveedorAutenticacion>
    </BrowserRouter>
  )
}
