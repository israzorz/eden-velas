import { Check, X } from 'lucide-react'
import { evaluarContrasena, ETIQUETAS_FORTALEZA_CONTRASENA, puntajeContrasena } from '../../utilidades/contrasena'
import { combinarClases } from '../../utilidades/varios'

interface PropiedadesFortalezaContrasena {
  contrasena: string
  /** Id del campo de contraseña al que se asocian las reglas (aria-describedby). */
  descritoPor?: string
}

/**
 * Indicador visual de fortaleza y lista de reglas cumplidas/pendientes.
 * Reutilizado en registro, recuperación y edición de vendedoras.
 */
export function FortalezaContrasena({ contrasena, descritoPor }: PropiedadesFortalezaContrasena) {
  const reglas = evaluarContrasena(contrasena)
  const puntaje = puntajeContrasena(contrasena)
  const etiqueta = ETIQUETAS_FORTALEZA_CONTRASENA[puntaje]

  return (
    <div className="password-strength" id={descritoPor}>
      <div
        className="password-strength__bar"
        role="meter"
        aria-valuenow={puntaje}
        aria-valuemin={0}
        aria-valuemax={4}
        aria-label={`Fortaleza de la clave: ${etiqueta}`}
      >
        {[1, 2, 3, 4].map((paso) => (
          <span
            key={paso}
            className={combinarClases(
              'password-strength__step',
              puntaje >= paso && `is-on level-${puntaje}`,
            )}
          />
        ))}
      </div>
      <p className="password-strength__label">Fortaleza: {etiqueta}</p>
      <ul className="password-strength__rules">
        {reglas.map((regla) => (
          <li key={regla.id} className={regla.cumplida ? 'is-ok' : undefined}>
            <span className="password-strength__mark" aria-hidden="true">
              {regla.cumplida ? <Check size={13} /> : <X size={13} />}
            </span>
            {regla.etiqueta}
            <span className="visually-hidden">
              {regla.cumplida ? ' (cumplida)' : ' (pendiente)'}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
