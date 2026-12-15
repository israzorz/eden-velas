import { ArrowLeft, LogIn, UserPlus, KeyRound, RefreshCw } from 'lucide-react'
import { useEffect, useState, type FormEvent, type ReactElement } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Logotipo } from '../../componentes/marca/Logotipo'
import { Boton } from '../../componentes/interfaz/Boton'
import { Campo } from '../../componentes/interfaz/Campo'
import { AlertaEnLinea, CargadorPagina } from '../../componentes/interfaz/Estados'
import { inicioPorRol } from '../../configuracion/rutas'
import { useAutenticacion } from '../../hooks/useAutenticacion'
import { useTituloDocumento } from '../../hooks/useTituloDocumento'
import { aErrorServicio, servicioAutenticacion } from '../../servicios'
import type { UsuarioDTO } from '../../tipos'
import { formatearFechaHora } from '../../utilidades/formato'

interface EstadoAcceso {
  origen?: string
}

interface CaptchaActual {
  id: string
  imagen: string
}

const INTENTOS_MAXIMOS = 3

function resolverDestino(usuario: UsuarioDTO, desde?: string): string {
  if (desde) {
    if (desde.startsWith('/admin') && usuario.role === 'owner') return desde
    if (desde.startsWith('/vendedora') && (usuario.role === 'seller' || usuario.role === 'owner')) {
      return desde
    }
  }
  return inicioPorRol(usuario.role)
}

export function PaginaAcceso() {
  useTituloDocumento('Acceso del personal')
  const { usuario, estado, iniciarSesion, bloqueadoHasta } = useAutenticacion()
  const navegar = useNavigate()
  const ubicacion = useLocation()
  const desde = (ubicacion.state as EstadoAcceso | null)?.origen

  const [nombreUsuario, establecerNombreUsuario] = useState('')
  const [contrasena, establecerContrasena] = useState('')
  const [erroresCampos, establecerErroresCampos] = useState<{
    username?: string
    password?: string
    captcha?: string
  }>({})
  const [error, establecerError] = useState<string | null>(null)
  const [cargando, establecerCargando] = useState(false)
  const [captcha, establecerCaptcha] = useState<CaptchaActual | null>(null)
  const [captchaTexto, establecerCaptchaTexto] = useState('')
  const [bloqueadaPorIntentos, establecerBloqueadaPorIntentos] = useState<string | null>(null)

  const cuentaBloqueada = bloqueadaPorIntentos ?? bloqueadoHasta

  async function recargarCaptcha(): Promise<void> {
    try {
      const nuevo = await servicioAutenticacion.obtenerCaptcha()
      establecerCaptcha(nuevo)
    } catch {
      establecerCaptcha(null)
    }
    establecerCaptchaTexto('')
  }

  useEffect(() => {
    void recargarCaptcha()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (estado === 'cargando') {
    return <CargadorPagina etiqueta="Cargando el acceso…" />
  }

  if (estado === 'autenticado' && usuario) {
    return <Navigate to={resolverDestino(usuario, desde)} replace />
  }

  function validar(): boolean {
    const errores: { username?: string; password?: string; captcha?: string } = {}
    if (nombreUsuario.trim() === '') errores.username = 'Ingresa tu usuario.'
    if (contrasena === '') errores.password = 'Ingresa tu clave.'
    if (!captcha) {
      errores.captcha = 'No pudimos cargar el CAPTCHA. Pulsa el botón de actualizar.'
    } else if (captchaTexto.trim() === '') {
      errores.captcha = 'Escribe el código que ves en la imagen.'
    }
    establecerErroresCampos(errores)
    return Object.keys(errores).length === 0
  }

  function mostrarIntentos(): ReactElement | null {
    // Mientras no hay sesión, `usuario` es null: el aviso se muestra siempre
    // (el backend informa cuántos intentos quedan en cada error 401).
    if (cuentaBloqueada) return null
    return (
      <p className="login-attempts" style={{ textAlign: 'center', margin: '12px 0', fontSize: 14 }}>
        Tienes <strong>{INTENTOS_MAXIMOS} intentos</strong> antes de bloquear la cuenta
        temporalmente.
      </p>
    )
  }

  async function manejarEnvio(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    establecerError(null)
    if (!validar()) return
    establecerCargando(true)
    try {
      const usuarioSesion = await iniciarSesion({
        username: nombreUsuario,
        password: contrasena,
        captchaId: captcha?.id ?? '',
        captchaAnswer: captchaTexto.trim(),
      })
      navegar(resolverDestino(usuarioSesion, desde), { replace: true })
    } catch (causa) {
      const errorServicio = aErrorServicio(causa)
      establecerError(errorServicio.message)
      // Actualizar estado de bloqueo e intentos desde el servicio
      if (errorServicio.lockedUntil) {
        establecerBloqueadaPorIntentos(errorServicio.lockedUntil)
      }
      // El código CAPTCHA se consume en cada intento: siempre toca cargar uno nuevo.
      await recargarCaptcha()
    } finally {
      establecerCargando(false)
    }
  }

  return (
    <div className="login-page">
      <main className="login-page__main">
        <div className="login-page__brand">
          <Logotipo />
        </div>
        <h1 className="login-page__title">Acceso del personal</h1>
        <p className="login-page__lead">
          Ingresa con tu cuenta de tienda para registrar ventas o administrar el catálogo.
        </p>

        <div className="login-card">
          <form className="login-form" onSubmit={manejarEnvio} noValidate>
            <Campo
              etiqueta="Usuario"
              htmlFor="login-username"
              required
              error={erroresCampos.username}
            >
              <input
                id="login-username"
                name="username"
                type="text"
                className="input"
                placeholder="tu.usuario"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                value={nombreUsuario}
                onChange={(evento) => establecerNombreUsuario(evento.target.value)}
                aria-invalid={Boolean(erroresCampos.username)}
                aria-describedby={erroresCampos.username ? 'login-username-error' : undefined}
              />
            </Campo>

            <Campo
              etiqueta="Clave"
              htmlFor="login-password"
              required
              error={erroresCampos.password}
            >
              <input
                id="login-password"
                name="password"
                type="password"
                className="input"
                placeholder="••••••••"
                autoComplete="current-password"
                value={contrasena}
                onChange={(evento) => establecerContrasena(evento.target.value)}
                aria-invalid={Boolean(erroresCampos.password)}
                aria-describedby={erroresCampos.password ? 'login-password-error' : undefined}
              />
            </Campo>

            <Campo
              etiqueta="Captcha"
              htmlFor="login-captcha"
              required
              error={erroresCampos.captcha}
              pista="Escribe las letras y números que aparecen en la imagen."
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                {captcha ? (
                  <img
                    src={captcha.imagen}
                    alt="Captcha: escribe este código en el campo de abajo"
                    width={178}
                    height={62}
                    style={{ borderRadius: 6, border: '1px solid #d9cfc0', display: 'block' }}
                  />
                ) : (
                  <span style={{ fontSize: 14, opacity: 0.75 }}>Cargando CAPTCHA…</span>
                )}
                <Boton
                  variante="outline"
                  tamano="sm"
                  onClick={() => void recargarCaptcha()}
                  icono={<RefreshCw size={14} aria-hidden="true" />}
                >
                  Otro
                </Boton>
              </div>
              <input
                id="login-captcha"
                name="captcha"
                type="text"
                className="input"
                placeholder="Código de la imagen"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                maxLength={20}
                value={captchaTexto}
                onChange={(evento) => establecerCaptchaTexto(evento.target.value)}
                aria-invalid={Boolean(erroresCampos.captcha)}
                aria-describedby={erroresCampos.captcha ? 'login-captcha-error' : undefined}
              />
            </Campo>

            {mostrarIntentos()}

            {cuentaBloqueada ? (
              <AlertaEnLinea tono="warning">
                Cuenta bloqueada temporalmente hasta{' '}
                <strong>{formatearFechaHora(cuentaBloqueada)}</strong>. Intenta nuevamente después
                de esa hora.
              </AlertaEnLinea>
            ) : null}

            {error ? <AlertaEnLinea tono="error">{error}</AlertaEnLinea> : null}

            <Boton
              type="submit"
              variante="primary"
              tamano="lg"
              anchoCompleto
              cargando={cargando}
              icono={<LogIn size={17} aria-hidden="true" />}
            >
              Entrar
            </Boton>
          </form>

          <div className="login-links">
            <Link to="/recuperar">
              <KeyRound size={14} aria-hidden="true" /> ¿Olvidaste tu clave?
            </Link>
            <Link to="/registro">
              <UserPlus size={14} aria-hidden="true" /> Crear cuenta de vendedora
            </Link>
          </div>
        </div>

        <Link to="/" className="login-back">
          <ArrowLeft size={15} aria-hidden="true" /> Volver a la tienda
        </Link>
      </main>
    </div>
  )
}
