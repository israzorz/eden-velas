import { useEffect } from 'react'
import { NOMBRE_APLICACION } from '../configuracion/rutas'

export function useTituloDocumento(titulo: string): void {
  useEffect(() => {
    const anterior = document.title
    document.title = `${titulo} · ${NOMBRE_APLICACION}`
    return () => {
      document.title = anterior
    }
  }, [titulo])
}
