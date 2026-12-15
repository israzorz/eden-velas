import { ArrowLeft, CheckCircle2, UserPlus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FortalezaContrasena } from '../../componentes/autenticacion/FortalezaContrasena'
import { Logotipo } from '../../componentes/marca/Logotipo'
import { Boton } from '../../componentes/interfaz/Boton'
import { Campo } from '../../componentes/interfaz/Campo'
import { AlertaEnLinea } from '../../componentes/interfaz/Estados'
import { useTituloDocumento } from '../../hooks/useTituloDocumento'
import { servicioAutenticacion, aErrorServicio } from '../../servicios'
import { esCorreoValido, esUsuarioValido } from '../../utilidades/validacion'
import { esContrasenaFuerte } from '../../utilidades/contrasena'

interface ErroresFormulario {
  fullName?: string
  username?: string
  email?: string
  password?: string
}

export function PaginaRegistro() {
  useTituloDocumento('Registro de vendedoras')
  const navegar = useNavigate()

  const [nombreCompleto, establecerNombreCompleto] = useState('')
  const [nombreUsuario, establecerNombreUsuario] = useState('')
  const [correo, establecerCorreo] = useState('')
  const [contrasena, establecerContrasena] = useState('')
  const [errores, establecerErrores] = useState<ErroresFormulario>({})
  const [error, establecerError] = useState<string | null>(null)
  const [guardando, establecerGuardando] = useState(false)
  const [listo, establecerListo] = useState(false)

  function validar(): boolean {
    const siguiente: ErroresFormulario = {}
    if (nombreCompleto.trim().length < 3) {
      siguiente.fullName = 'Escribe tu nombre completo (mínimo 3 caracteres).'
    }
    if (!esUsuarioValido(nombreUsuario.trim())) {
      siguiente.username =
        'Usa entre 3 y 24 caracteres: minúsculas, números, punto, guion o guion bajo.'
    }
    if (!esCorreoValido(correo)) {
      siguiente.email = 'Escribe un correo electrónico válido.'
    }
    if (!esContrasenaFuerte(contrasena)) {
      siguiente.password = 'La clave no cumple todas las reglas de la lista.'
    }
    establecerErrores(siguiente)
    return Object.keys(siguiente).length === 0
  }

  async function manejarEnvio(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    establecerError(null)
    if (!validar()) return
    establecerGuardando(true)
    try {
      await servicioAutenticacion.registrar({
        fullName: nombreCompleto.trim(),
        username: nombreUsuario.trim(),
        email: correo.trim(),
        password: contrasena,
      })
      establecerListo(true)
    } catch (causa) {
      establecerError(aErrorServicio(causa).message)
    } finally {
      establecerGuardando(false)
    }
  }

  return (
    <div className="login-page">
      <main className="login-page__main">
        <div className="login-page__brand">
          <Logotipo />
        </div>
        <h1 className="login-page__title">Registro de vendedoras</h1>
        <p className="login-page__lead">
          Crea tu cuenta para registrar ventas en la feria y el taller. La dueña revisa cada
          solicitud antes de dar acceso.
        </p>

        <div className="login-card">
          {listo ? (
            <div className="register-success">
              <span className="register-success__icon" aria-hidden="true">
                <CheckCircle2 size={28} />
              </span>
              <h2>Solicitud enviada</h2>
              <p>
                Registramos tu cuenta como <strong>@{nombreUsuario.trim()}</strong> en estado
                pendiente de aprobación. Cuando la dueña la apruebe podrás iniciar sesión.
              </p>
              <AlertaEnLinea tono="info">
                La dueña puede aprobar tu cuenta desde el panel de vendedoras. Cuando lo haga,
                podrás iniciar sesión con tu usuario y clave.
              </AlertaEnLinea>
              <Boton
                variante="primary"
                anchoCompleto
                onClick={() => navegar('/acceso', { replace: true })}
              >
                Ir a iniciar sesión
              </Boton>
            </div>
          ) : (
            <form className="login-form" onSubmit={manejarEnvio} noValidate>
              <Campo
                etiqueta="Nombre completo"
                htmlFor="register-fullname"
                required
                error={errores.fullName}
              >
                <input
                  id="register-fullname"
                  name="fullName"
                  type="text"
                  className="input"
                  placeholder="Ej. Mireya Ticona"
                  autoComplete="name"
                  value={nombreCompleto}
                  onChange={(evento) => establecerNombreCompleto(evento.target.value)}
                  aria-invalid={Boolean(errores.fullName)}
                  aria-describedby={errores.fullName ? 'register-fullname-error' : undefined}
                />
              </Campo>

              <Campo
                etiqueta="Usuario"
                htmlFor="register-username"
                required
                error={errores.username}
                pista="Se usa para iniciar sesión. Solo minúsculas y sin espacios."
              >
                <input
                  id="register-username"
                  name="username"
                  type="text"
                  className="input"
                  placeholder="Ej. mireya"
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={nombreUsuario}
                  onChange={(evento) => establecerNombreUsuario(evento.target.value.toLowerCase())}
                  aria-invalid={Boolean(errores.username)}
                  aria-describedby={
                    errores.username ? 'register-username-error' : 'register-username-hint'
                  }
                />
              </Campo>

              <Campo
                etiqueta="Correo electrónico"
                htmlFor="register-email"
                required
                error={errores.email}
              >
                <input
                  id="register-email"
                  name="email"
                  type="email"
                  className="input"
                  placeholder="tu.correo@ejemplo.com"
                  autoComplete="email"
                  value={correo}
                  onChange={(evento) => establecerCorreo(evento.target.value)}
                  aria-invalid={Boolean(errores.email)}
                  aria-describedby={errores.email ? 'register-email-error' : undefined}
                />
              </Campo>

              <Campo
                etiqueta="Clave"
                htmlFor="register-password"
                required
                error={errores.password}
              >
                <input
                  id="register-password"
                  name="password"
                  type="password"
                  className="input"
                  placeholder="••••••••"
                  autoComplete="new-password"
                  value={contrasena}
                  onChange={(evento) => establecerContrasena(evento.target.value)}
                  aria-invalid={Boolean(errores.password)}
                  aria-describedby={
                    errores.password
                      ? 'register-password-error'
                      : 'register-password-strength'
                  }
                />
              </Campo>

              <FortalezaContrasena contrasena={contrasena} descritoPor="register-password-strength" />

              {error ? <AlertaEnLinea tono="error">{error}</AlertaEnLinea> : null}

              <Boton
                type="submit"
                variante="primary"
                tamano="lg"
                anchoCompleto
                cargando={guardando}
                icono={<UserPlus size={17} aria-hidden="true" />}
              >
                Crear cuenta
              </Boton>
            </form>
          )}

          <p className="login-aviso">
            Las cuentas nuevas quedan pendientes de aprobación: no podrás iniciar sesión hasta
            que la dueña las autorice.
          </p>
        </div>

        <Link to="/acceso" className="login-back">
          <ArrowLeft size={15} aria-hidden="true" /> Volver al acceso
        </Link>
      </main>
    </div>
  )
}
