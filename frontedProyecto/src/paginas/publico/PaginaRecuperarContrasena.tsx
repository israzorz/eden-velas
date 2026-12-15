import { ArrowLeft, KeyRound, MailCheck, ShieldCheck } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Logotipo } from '../../componentes/marca/Logotipo'
import { FortalezaContrasena } from '../../componentes/autenticacion/FortalezaContrasena'
import { Boton } from '../../componentes/interfaz/Boton'
import { Campo } from '../../componentes/interfaz/Campo'
import { AlertaEnLinea } from '../../componentes/interfaz/Estados'
import { useTituloDocumento } from '../../hooks/useTituloDocumento'
import { servicioAutenticacion, aErrorServicio } from '../../servicios'
import { esContrasenaFuerte } from '../../utilidades/contrasena'

const CORREO_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function PaginaRecuperarContrasena() {
  useTituloDocumento('Recuperar contraseña')
  const navegar = useNavigate()

  // Flujo: 1) usuario → 2) correo (y aviso "correo enviado") → 3) código + nueva clave
  const [paso, establecerPaso] = useState<1 | 2 | 3>(1)
  const [identificador, establecerIdentificador] = useState('')
  const [correo, establecerCorreo] = useState('')
  const [correoEnviado, establecerCorreoEnviado] = useState(false)
  const [mensajeSolicitud, establecerMensajeSolicitud] = useState<string | null>(null)
  const [codigo, establecerCodigo] = useState('')
  const [contrasena, establecerContrasena] = useState('')
  const [errorIdentificador, establecerErrorIdentificador] = useState<string | null>(null)
  const [errorCorreo, establecerErrorCorreo] = useState<string | null>(null)
  const [errorCodigo, establecerErrorCodigo] = useState<string | null>(null)
  const [errorContrasena, establecerErrorContrasena] = useState<string | null>(null)
  const [error, establecerError] = useState<string | null>(null)
  const [guardando, establecerGuardando] = useState(false)
  const [listo, establecerListo] = useState(false)

  function reiniciar() {
    establecerPaso(1)
    establecerIdentificador('')
    establecerCorreo('')
    establecerCorreoEnviado(false)
    establecerMensajeSolicitud(null)
    establecerCodigo('')
    establecerContrasena('')
    establecerError(null)
    establecerErrorIdentificador(null)
    establecerErrorCorreo(null)
    establecerErrorCodigo(null)
    establecerErrorContrasena(null)
  }

  /** Paso 1: solo pedimos el usuario; el correo se pide en el paso 2. */
  function manejarSolicitud(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    establecerError(null)
    establecerErrorIdentificador(null)
    if (identificador.trim() === '') {
      establecerErrorIdentificador('Escribe tu usuario.')
      return
    }
    establecerPaso(2)
  }

  /** Paso 2: pide el correo y dispara el envío del código a esa dirección. */
  async function manejarCorreo(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    establecerError(null)
    establecerErrorCorreo(null)
    const valor = correo.trim().toLowerCase()
    if (valor === '') {
      establecerErrorCorreo('Escribe tu correo electrónico.')
      return
    }
    if (!CORREO_REGEX.test(valor)) {
      establecerErrorCorreo('Escribe un correo electrónico válido.')
      return
    }
    establecerGuardando(true)
    try {
      const resultado = await servicioAutenticacion.solicitarRecuperacionContrasena(
        identificador.trim(),
        valor,
      )
      establecerMensajeSolicitud(resultado.message)
      establecerCorreoEnviado(true)
    } catch (causa) {
      establecerError(aErrorServicio(causa).message)
    } finally {
      establecerGuardando(false)
    }
  }

  async function manejarConfirmacion(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    establecerError(null)
    establecerErrorCodigo(null)
    establecerErrorContrasena(null)
    let valida = true
    if (codigo.trim() === '') {
      establecerErrorCodigo('Ingresa el código de verificación.')
      valida = false
    }
    if (!esContrasenaFuerte(contrasena)) {
      establecerErrorContrasena('La nueva clave no cumple todas las reglas de la lista.')
      valida = false
    }
    if (!valida) return

    establecerGuardando(true)
    try {
      await servicioAutenticacion.completarRecuperacionContrasena({
        identifier: identificador.trim(),
        code: codigo.trim(),
        newPassword: contrasena,
      })
      establecerListo(true)
    } catch (causa) {
      establecerError(aErrorServicio(causa).message)
    } finally {
      establecerGuardando(false)
    }
  }

  const tituloPaso =
    paso === 1
      ? 'Escribe tu usuario para iniciar la recuperación de tu clave.'
      : paso === 2
        ? correoEnviado
          ? 'Enviamos un código de recuperación a tu correo.'
          : 'Ahora escribe el correo registrado en tu cuenta.'
        : 'Confirma el código y define tu nueva clave.'

  return (
    <div className="login-page">
      <main className="login-page__main">
        <div className="login-page__brand">
          <Logotipo />
        </div>
        <h1 className="login-page__title">Recuperar contraseña</h1>
        <p className="login-page__lead">{tituloPaso}</p>

        <div className="login-card">
          {listo ? (
            <div className="register-success">
              <span className="register-success__icon" aria-hidden="true">
                <ShieldCheck size={28} />
              </span>
              <h2>Clave actualizada</h2>
              <p>Tu nueva clave quedó guardada. Ya puedes iniciar sesión con ella.</p>
              <Boton variante="primary" anchoCompleto onClick={() => navegar('/acceso', { replace: true })}>
                Ir a iniciar sesión
              </Boton>
            </div>
          ) : paso === 1 ? (
            <form className="login-form" onSubmit={manejarSolicitud} noValidate>
              <Campo
                etiqueta="Usuario"
                htmlFor="recover-identifier"
                required
                error={errorIdentificador ?? undefined}
              >
                <input
                  id="recover-identifier"
                  name="identifier"
                  type="text"
                  className="input"
                  placeholder="genesis · mireya"
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={identificador}
                  onChange={(evento) => establecerIdentificador(evento.target.value)}
                  aria-invalid={Boolean(errorIdentificador)}
                  aria-describedby={errorIdentificador ? 'recover-identifier-error' : undefined}
                />
              </Campo>

              {error ? <AlertaEnLinea tono="error">{error}</AlertaEnLinea> : null}

              <Boton
                type="submit"
                variante="primary"
                tamano="lg"
                anchoCompleto
                icono={<KeyRound size={17} aria-hidden="true" />}
              >
                Continuar
              </Boton>
            </form>
          ) : paso === 2 && !correoEnviado ? (
            <form className="login-form" onSubmit={manejarCorreo} noValidate>
              <Campo etiqueta="Correo" htmlFor="recover-email" required error={errorCorreo ?? undefined}>
                <input
                  id="recover-email"
                  name="email"
                  type="email"
                  className="input"
                  placeholder="tucorreo@ejemplo.com"
                  autoComplete="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={correo}
                  onChange={(evento) => establecerCorreo(evento.target.value)}
                  aria-invalid={Boolean(errorCorreo)}
                  aria-describedby={errorCorreo ? 'recover-email-error' : undefined}
                />
              </Campo>

              {error ? <AlertaEnLinea tono="error">{error}</AlertaEnLinea> : null}

              <Boton
                type="submit"
                variante="primary"
                tamano="lg"
                anchoCompleto
                cargando={guardando}
                icono={<MailCheck size={17} aria-hidden="true" />}
              >
                Enviar código a mi correo
              </Boton>

              <Boton variante="ghost" anchoCompleto onClick={reiniciar} disabled={guardando}>
                Usar otro usuario
              </Boton>
            </form>
          ) : paso === 2 ? (
            <div className="login-form">
              {mensajeSolicitud ? <AlertaEnLinea tono="info">{mensajeSolicitud}</AlertaEnLinea> : null}

              <p style={{ textAlign: 'center', fontSize: 14, margin: '4px 0' }}>
                Abre tu correo y busca el mensaje <strong>«Edén Velas · Código de recuperación»</strong>:
                contiene un código de 6 dígitos.
              </p>

              <Boton
                variante="primary"
                tamano="lg"
                anchoCompleto
                onClick={() => {
                  establecerPaso(3)
                  establecerError(null)
                }}
                icono={<KeyRound size={17} aria-hidden="true" />}
              >
                Ya recibí el código
              </Boton>

              <Boton variante="ghost" anchoCompleto onClick={reiniciar}>
                Usar otro usuario o correo
              </Boton>
            </div>
          ) : paso === 3 ? (
            <form className="login-form" onSubmit={manejarConfirmacion} noValidate>
              {mensajeSolicitud ? <AlertaEnLinea tono="info">{mensajeSolicitud}</AlertaEnLinea> : null}

              <Campo etiqueta="Código de verificación" htmlFor="recover-code" required error={errorCodigo ?? undefined}>
                <input
                  id="recover-code"
                  name="code"
                  type="text"
                  className="input"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder="123456"
                  maxLength={6}
                  value={codigo}
                  onChange={(evento) => establecerCodigo(evento.target.value.replace(/\D/g, ''))}
                  aria-invalid={Boolean(errorCodigo)}
                  aria-describedby={errorCodigo ? 'recover-code-error' : undefined}
                />
              </Campo>

              <Campo
                etiqueta="Nueva clave"
                htmlFor="recover-password"
                required
                error={errorContrasena ?? undefined}
              >
                <input
                  id="recover-password"
                  name="password"
                  type="password"
                  className="input"
                  placeholder="••••••••"
                  autoComplete="new-password"
                  value={contrasena}
                  onChange={(evento) => establecerContrasena(evento.target.value)}
                  aria-invalid={Boolean(errorContrasena)}
                  aria-describedby={
                    errorContrasena ? 'recover-password-error' : 'recover-password-strength'
                  }
                />
              </Campo>

              <FortalezaContrasena contrasena={contrasena} descritoPor="recover-password-strength" />

              {error ? <AlertaEnLinea tono="error">{error}</AlertaEnLinea> : null}

              <Boton
                type="submit"
                variante="primary"
                tamano="lg"
                anchoCompleto
                cargando={guardando}
                icono={<MailCheck size={17} aria-hidden="true" />}
              >
                Guardar nueva clave
              </Boton>

              <Boton variante="ghost" anchoCompleto onClick={reiniciar} disabled={guardando}>
                Usar otro usuario o correo
              </Boton>
            </form>
          ) : null}
        </div>

        <Link to="/acceso" className="login-back">
          <ArrowLeft size={15} aria-hidden="true" /> Volver al acceso
        </Link>
      </main>
    </div>
  )
}
