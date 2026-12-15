import { useEffect, useState, type ReactNode } from 'react'
import { servicioAutenticacion } from '../servicios'
import type { EntradaInicioSesion, UsuarioDTO } from '../tipos'
import { ContextoAutenticacion, type EstadoAutenticacion } from './contextoAutenticacion'

export function ProveedorAutenticacion({ children }: { children: ReactNode }) {
  const [usuario, establecerUsuario] = useState<UsuarioDTO | null>(null)
  const [estado, establecerEstado] = useState<EstadoAutenticacion>('cargando')

  const intentosRestantes =
    usuario?.failedAttempts !== undefined ? Math.max(0, 3 - usuario.failedAttempts) : 3
  const bloqueadoHasta = usuario?.lockedUntil ?? null

  useEffect(() => {
    let activo = true
    servicioAutenticacion
      .obtenerSesion()
      .then((usuarioSesion) => {
        if (!activo) return
        establecerUsuario(usuarioSesion)
        establecerEstado(usuarioSesion ? 'autenticado' : 'anonimo')
      })
      .catch(() => {
        if (!activo) return
        establecerUsuario(null)
        establecerEstado('anonimo')
      })
    return () => {
      activo = false
    }
  }, [])

  async function iniciarSesion(entrada: EntradaInicioSesion): Promise<UsuarioDTO> {
    const sesion = await servicioAutenticacion.iniciarSesion(entrada)
    establecerUsuario(sesion.user)
    establecerEstado('autenticado')
    return sesion.user
  }

  async function cerrarSesion(): Promise<void> {
    try {
      await servicioAutenticacion.cerrarSesion()
    } finally {
      establecerUsuario(null)
      establecerEstado('anonimo')
    }
  }

  async function actualizarSesion(): Promise<void> {
    const usuarioSesion = await servicioAutenticacion.obtenerSesion()
    establecerUsuario(usuarioSesion)
    establecerEstado(usuarioSesion ? 'autenticado' : 'anonimo')
  }

  return (
    <ContextoAutenticacion.Provider
      value={{
        usuario,
        estado,
        intentosRestantes,
        bloqueadoHasta,
        iniciarSesion,
        cerrarSesion,
        actualizarSesion,
      }}
    >
      {children}
    </ContextoAutenticacion.Provider>
  )
}
