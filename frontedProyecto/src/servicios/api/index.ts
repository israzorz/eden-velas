import type { Servicios } from '../contratos'
import { ServicioApiRegistrosAcceso } from './servicioRegistrosAcceso'
import { ServicioApiAutenticacion } from './servicioAutenticacion'
import { ServicioApiVelas } from './servicioVelas'
import { ServicioApiInventario } from './servicioInventario'
import { ServicioApiReportes } from './servicioReportes'
import { ServicioApiVentas } from './servicioVentas'
import { ServicioApiVendedoras } from './servicioVendedoras'

export function crearServiciosApi(): Servicios {
  return {
    servicioAutenticacion: new ServicioApiAutenticacion(),
    servicioVelas: new ServicioApiVelas(),
    servicioVendedoras: new ServicioApiVendedoras(),
    servicioVentas: new ServicioApiVentas(),
    servicioReportes: new ServicioApiReportes(),
    servicioInventario: new ServicioApiInventario(),
    servicioRegistrosAcceso: new ServicioApiRegistrosAcceso(),
  }
}
