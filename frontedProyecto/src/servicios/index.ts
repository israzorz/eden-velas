import type { Servicios } from './contratos'
import { crearServiciosApi } from './api'

/**
 * Implementación única de los servicios: cliente HTTP contra el backend
 * (VITE_API_URL). Toda la información proviene de la API.
 */
export const servicios: Servicios = crearServiciosApi()

export const servicioAutenticacion = servicios.servicioAutenticacion
export const servicioVelas = servicios.servicioVelas
export const servicioVendedoras = servicios.servicioVendedoras
export const servicioVentas = servicios.servicioVentas
export const servicioReportes = servicios.servicioReportes
export const servicioInventario = servicios.servicioInventario
export const servicioRegistrosAcceso = servicios.servicioRegistrosAcceso

export { ErrorServicio, esErrorServicio, aErrorServicio } from './contratos'
export type {
  ServicioAutenticacion,
  ServicioVelas,
  ServicioVendedoras,
  ServicioVentas,
  ServicioReportes,
  ServicioInventario,
  ServicioRegistrosAcceso,
  Servicios,
} from './contratos'
