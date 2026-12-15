import { createContext } from 'react'
import type { EntradaInicioSesion, UsuarioDTO } from '../tipos'

export type EstadoAutenticacion = 'cargando' | 'autenticado' | 'anonimo'

export interface ValorContextoAutenticacion {
  usuario: UsuarioDTO | null
  estado: EstadoAutenticacion
  intentosRestantes: number
  bloqueadoHasta: string | null
  iniciarSesion: (entrada: EntradaInicioSesion) => Promise<UsuarioDTO>
  cerrarSesion: () => Promise<void>
  actualizarSesion: () => Promise<void>
}

export const ContextoAutenticacion = createContext<ValorContextoAutenticacion | null>(null)
