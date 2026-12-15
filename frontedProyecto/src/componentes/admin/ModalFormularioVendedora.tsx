import { useEffect, useState, type FormEvent } from 'react'
import { FortalezaContrasena } from '../autenticacion/FortalezaContrasena'
import { servicioVendedoras, aErrorServicio } from '../../servicios'
import type { UsuarioDTO } from '../../tipos'
import { esContrasenaFuerte } from '../../utilidades/contrasena'
import {
  esBlanco,
  esCorreoValido,
  esUsuarioValido,
} from '../../utilidades/validacion'
import { Boton } from '../interfaz/Boton'
import { Campo } from '../interfaz/Campo'
import { AlertaEnLinea } from '../interfaz/Estados'
import { Modal } from '../interfaz/Modal'

interface PropiedadesModalFormularioVendedora {
  abierto: boolean
  vendedora: UsuarioDTO | null
  alCerrar: () => void
  alGuardar: (mensaje: string) => void
}

interface ErroresFormulario {
  fullName?: string
  username?: string
  email?: string
  password?: string
}

export function ModalFormularioVendedora({ abierto, vendedora, alCerrar, alGuardar }: PropiedadesModalFormularioVendedora) {
  const [nombreCompleto, establecerNombreCompleto] = useState('')
  const [nombreUsuario, establecerNombreUsuario] = useState('')
  const [correo, establecerCorreo] = useState('')
  const [contrasena, establecerContrasena] = useState('')
  const [activo, establecerActivo] = useState(true)
  const [errores, establecerErrores] = useState<ErroresFormulario>({})
  const [error, establecerError] = useState<string | null>(null)
  const [guardando, establecerGuardando] = useState(false)

  useEffect(() => {
    if (!abierto) return
    establecerNombreCompleto(vendedora?.fullName ?? '')
    establecerNombreUsuario(vendedora?.username ?? '')
    establecerCorreo(vendedora?.email ?? '')
    establecerContrasena('')
    establecerActivo(vendedora?.active ?? true)
    establecerErrores({})
    establecerError(null)
    establecerGuardando(false)
  }, [abierto, vendedora])

  function validar(): boolean {
    const siguiente: ErroresFormulario = {}
    if (esBlanco(nombreCompleto) || nombreCompleto.trim().length < 3) {
      siguiente.fullName = 'Escribe el nombre completo (mínimo 3 caracteres).'
    }
    if (!esUsuarioValido(nombreUsuario.trim())) {
      siguiente.username =
        'Usa entre 3 y 24 caracteres: minúsculas, números, punto, guion o guion bajo.'
    }
    if (!esCorreoValido(correo)) {
      siguiente.email = 'Escribe un correo electrónico válido.'
    }
    if (!vendedora && !esContrasenaFuerte(contrasena)) {
      siguiente.password = 'La clave no cumple todas las reglas de la lista.'
    }
    if (vendedora && contrasena !== '' && !esContrasenaFuerte(contrasena)) {
      siguiente.password = 'La nueva clave no cumple todas las reglas de la lista.'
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
      if (vendedora) {
        await servicioVendedoras.actualizar(vendedora.id, {
          fullName: nombreCompleto.trim(),
          username: nombreUsuario.trim(),
          email: correo.trim(),
          active: activo,
          ...(contrasena ? { password: contrasena } : {}),
        })
        alGuardar(`Los datos de ${nombreCompleto.trim()} se guardaron correctamente.`)
      } else {
        await servicioVendedoras.crear({
          fullName: nombreCompleto.trim(),
          username: nombreUsuario.trim(),
          email: correo.trim(),
          password: contrasena,
          active: activo,
        })
        alGuardar(`La vendedora ${nombreCompleto.trim()} fue creada correctamente.`)
      }
      alCerrar()
    } catch (causa) {
      establecerError(aErrorServicio(causa).message)
    } finally {
      establecerGuardando(false)
    }
  }

  return (
    <Modal
      abierto={abierto}
      titulo={vendedora ? 'Editar vendedora' : 'Nueva vendedora'}
      descripcion={
        vendedora
          ? 'Actualiza los datos de acceso o el estado de la cuenta.'
          : 'Crea una cuenta aprobada para que pueda registrar ventas en la tienda.'
      }
      alCerrar={() => {
        if (!guardando) alCerrar()
      }}
      pie={
        <>
          <Boton variante="ghost" onClick={alCerrar} disabled={guardando}>
            Cancelar
          </Boton>
          <Boton type="submit" form="seller-form" cargando={guardando}>
            {vendedora ? 'Guardar cambios' : 'Crear vendedora'}
          </Boton>
        </>
      }
    >
      <form id="seller-form" className="form-grid" onSubmit={manejarEnvio} noValidate>
        <Campo
          etiqueta="Nombre completo"
          htmlFor="seller-fullname"
          required
          error={errores.fullName}
          className="form-grid__full"
        >
          <input
            id="seller-fullname"
            className="input"
            type="text"
            value={nombreCompleto}
            onChange={(evento) => establecerNombreCompleto(evento.target.value)}
            placeholder="Ej. Mireya Ticona"
            autoComplete="name"
            aria-invalid={Boolean(errores.fullName)}
            aria-describedby={errores.fullName ? 'seller-fullname-error' : undefined}
          />
        </Campo>

        <Campo
          etiqueta="Usuario"
          htmlFor="seller-username"
          required
          error={errores.username}
          pista="Se usa para iniciar sesión. Solo minúsculas y sin espacios."
        >
          <input
            id="seller-username"
            className="input"
            type="text"
            value={nombreUsuario}
            onChange={(evento) => establecerNombreUsuario(evento.target.value.toLowerCase())}
            placeholder="Ej. mireya"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            aria-invalid={Boolean(errores.username)}
            aria-describedby={
              errores.username ? 'seller-username-error' : 'seller-username-hint'
            }
          />
        </Campo>

        <Campo
          etiqueta="Correo electrónico"
          htmlFor="seller-email"
          required
          error={errores.email}
          className="form-grid__full"
        >
          <input
            id="seller-email"
            className="input"
            type="email"
            value={correo}
            onChange={(evento) => establecerCorreo(evento.target.value)}
            placeholder="correo@ejemplo.com"
            autoComplete="email"
            aria-invalid={Boolean(errores.email)}
            aria-describedby={errores.email ? 'seller-email-error' : undefined}
          />
        </Campo>

        <Campo
          etiqueta={vendedora ? 'Nueva clave (opcional)' : 'Clave'}
          htmlFor="seller-password"
          required={!vendedora}
          error={errores.password}
          pista={vendedora ? 'Déjala en blanco para mantener la clave actual.' : undefined}
          className="form-grid__full"
        >
          <input
            id="seller-password"
            className="input"
            type="password"
            value={contrasena}
            onChange={(evento) => establecerContrasena(evento.target.value)}
            placeholder={vendedora ? 'Sin cambios' : '••••••••'}
            autoComplete="new-password"
            aria-invalid={Boolean(errores.password)}
            aria-describedby={
              errores.password ? 'seller-password-error' : 'seller-password-strength'
            }
          />
        </Campo>

        <div className="form-grid__full">
          <FortalezaContrasena
            contrasena={contrasena}
            descritoPor="seller-password-strength"
          />
        </div>

        <label className="checkbox form-grid__full">
          <input
            type="checkbox"
            checked={activo}
            onChange={(evento) => establecerActivo(evento.target.checked)}
          />
          <span>
            <strong>Cuenta activa</strong>
            <small>
              Si la desactivas, la vendedora no podrá iniciar sesión, pero sus ventas se
              conservan.
            </small>
          </span>
        </label>

        {error ? (
          <div className="form-grid__full">
            <AlertaEnLinea tono="error">{error}</AlertaEnLinea>
          </div>
        ) : null}
      </form>
    </Modal>
  )
}
