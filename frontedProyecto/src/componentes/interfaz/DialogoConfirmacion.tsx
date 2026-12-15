import { AlertTriangle } from 'lucide-react'
import { Boton } from './Boton'
import { Modal } from './Modal'

interface PropiedadesDialogoConfirmacion {
  abierto: boolean
  titulo: string
  mensaje: string
  etiquetaConfirmar?: string
  etiquetaCancelar?: string
  tono?: 'danger' | 'primary'
  cargando?: boolean
  alConfirmar: () => void
  alCerrar: () => void
}

export function DialogoConfirmacion({
  abierto,
  titulo,
  mensaje,
  etiquetaConfirmar = 'Confirmar',
  etiquetaCancelar = 'Cancelar',
  tono = 'danger',
  cargando = false,
  alConfirmar,
  alCerrar,
}: PropiedadesDialogoConfirmacion) {
  return (
    <Modal
      abierto={abierto}
      titulo={titulo}
      alCerrar={alCerrar}
      tamano="sm"
      pie={
        <>
          <Boton variante="ghost" onClick={alCerrar} disabled={cargando}>
            {etiquetaCancelar}
          </Boton>
          <Boton
            variante={tono === 'danger' ? 'danger' : 'primary'}
            onClick={alConfirmar}
            cargando={cargando}
            icono={<AlertTriangle size={16} aria-hidden="true" />}
          >
            {etiquetaConfirmar}
          </Boton>
        </>
      }
    >
      <p className="confirm-message">{mensaje}</p>
    </Modal>
  )
}
