import { useState, useEffect, type ChangeEvent } from 'react'
import { Boton } from '../interfaz/Boton'
import { Campo } from '../interfaz/Campo'
import { AlertaEnLinea } from '../interfaz/Estados'
import { servicioAutenticacion } from '../../servicios'

interface ReglaCaptcha {
  id: string
  imagen: string // Imagen SVG (data URI) con las letras a reconocer
}

export function useCaptcha() {
  const [captcha, establecerCaptcha] = useState<ReglaCaptcha | null>(null)
  const [input, establecerInput] = useState('')
  const [error, establecerError] = useState<string | null>(null)
  const [cargando, establecerCargando] = useState(false)

  // Solicitar nuevo CAPTCHA
  const solicitarCaptcha = async () => {
    establecerCargando(true)
    establecerError(null)
    try {
      const datos = await servicioAutenticacion.obtenerCaptcha()
      establecerCaptcha({
        id: datos.id,
        imagen: datos.imagen,
      })
      establecerInput('')
    } catch (causa) {
      establecerError(causa instanceof Error ? causa.message : 'No se pudo generar el CAPTCHA')
    } finally {
      establecerCargando(false)
    }
  }

  // Verificar CAPTCHA
  const verificarCaptcha = async (): Promise<boolean> => {
    if (!captcha || !input.trim()) {
      establecerError('Por favor ingresa el código CAPTCHA')
      return false
    }
    establecerCargando(true)
    establecerError(null)
    try {
      const { valido, mensaje } = await servicioAutenticacion.verificarCaptcha({
        captchaId: captcha.id,
        respuesta: input,
      })
      if (valido) {
        establecerCaptcha(null)
        establecerInput('')
        return true
      }
      establecerError(mensaje || 'CAPTCHA incorrecto')
      // Solicitar uno nuevo automáticamente
      await solicitarCaptcha()
      return false
    } catch (causa) {
      establecerError(causa instanceof Error ? causa.message : 'Error al verificar CAPTCHA')
      await solicitarCaptcha()
      return false
    } finally {
      establecerCargando(false)
    }
  }

  return {
    captcha,
    input,
    error,
    cargando,
    solicitarCaptcha,
    verificarCaptcha,
    actualizarInput: (evento: ChangeEvent<HTMLInputElement>) =>
      establecerInput(evento.target.value),
  }
}

export const CaptchaInput: React.FC = () => {
  const { captcha, input, error, cargando, solicitarCaptcha, verificarCaptcha, actualizarInput } = useCaptcha()

  // Si no hay captcha, solicitar uno
  useEffect(() => {
    if (!captcha) {
      solicitarCaptcha()
    }
  }, [captcha])

  return (
    <div className="captcha-container" style={{ maxWidth: 400, margin: '20px auto' }}>
      {captcha ? (
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <img
            src={captcha.imagen}
            alt="Captcha: escribe este código"
            width={178}
            height={62}
            style={{ borderRadius: 6, border: '1px solid #d9cfc0' }}
          />
          <Campo etiqueta="Escribe el código" htmlFor="captcha-input">
            <input
              id="captcha-input"
              name="captcha"
              type="text"
              className="input"
              value={input}
              onChange={actualizarInput}
              autoComplete="off"
            />
          </Campo>
          {error ? <AlertaEnLinea tono="error">{error}</AlertaEnLinea> : null}
          <Boton variante="primary" onClick={verificarCaptcha} disabled={cargando}>
            {cargando ? 'Verificando...' : 'Verificar'}
          </Boton>
          <Boton variante="outline" onClick={solicitarCaptcha} style={{ marginTop: 10 }}>
            Refrescar
          </Boton>
        </div>
      ) : (
        <p>Cargando CAPTCHA...</p>
      )}
    </div>
  )
}