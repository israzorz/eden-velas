import { Outlet } from 'react-router-dom'
import { PiePagina } from '../componentes/disposicion/PiePagina'
import { Encabezado } from '../componentes/disposicion/Encabezado'

export function DisposicionPublica() {
  return (
    <div className="public-shell">
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>
      <Encabezado />
      <main id="contenido">
        <Outlet />
      </main>
      <PiePagina />
    </div>
  )
}
