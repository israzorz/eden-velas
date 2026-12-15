import { ArrowDownLeft, ArrowUpRight, Scale } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { servicioInventario, aErrorServicio } from '../../servicios'
import type { VelaDTO } from '../../tipos'
import { aEntero } from '../../utilidades/validacion'
import { Boton } from '../interfaz/Boton'
import { Campo } from '../interfaz/Campo'
import { AlertaEnLinea } from '../interfaz/Estados'
import { Modal } from '../interfaz/Modal'
import { combinarClases } from '../../utilidades/varios'

interface PropiedadesModalAjustarStock {
  abierto: boolean
  vela: VelaDTO | null
  alCerrar: () => void
  alGuardar: (mensaje: string) => void
}

type TipoMovimiento = 'entrada' | 'salida' | 'ajuste'

const ETIQUETAS_TIPO: Record<TipoMovimiento, string> = {
  entrada: 'Entrada',
  salida: 'Salida',
  ajuste: 'Ajuste',
}

export function ModalAjustarStock({ abierto, vela, alCerrar, alGuardar }: PropiedadesModalAjustarStock) {
  const [tipo, establecerTipo] = useState<TipoMovimiento>('entrada')
  const [direccion, establecerDireccion] = useState<'sumar' | 'restar'>('sumar')
  const [cantidad, establecerCantidad] = useState('1')
  const [motivo, establecerMotivo] = useState('')
  const [nota, establecerNota] = useState('')
  const [errores, establecerErrores] = useState<{ quantity?: string; reason?: string }>({})
  const [error, establecerError] = useState<string | null>(null)
  const [guardando, establecerGuardando] = useState(false)

  useEffect(() => {
    if (!abierto) return
    establecerTipo('entrada')
    establecerDireccion('sumar')
    establecerCantidad('1')
    establecerMotivo('')
    establecerNota('')
    establecerErrores({})
    establecerError(null)
    establecerGuardando(false)
  }, [abierto, vela])

  const cantidadNumerica = aEntero(cantidad)
  const variacion = Number.isInteger(cantidadNumerica) && cantidadNumerica > 0
    ? tipo === 'salida' || (tipo === 'ajuste' && direccion === 'restar')
      ? -cantidadNumerica
      : cantidadNumerica
    : 0
  const stockPrevio = (vela?.stock ?? 0) + variacion

  function validar(): boolean {
    const siguiente: { quantity?: string; reason?: string } = {}
    if (!Number.isInteger(cantidadNumerica) || cantidadNumerica <= 0) {
      siguiente.quantity = 'Ingresa una cantidad entera mayor a 0.'
    }
    if (motivo.trim().length < 3) {
      siguiente.reason = 'Escribe el motivo del movimiento (mínimo 3 caracteres).'
    }
    if (vela && stockPrevio < 0) {
      siguiente.quantity = `No puedes restar más de ${vela.stock} unidades.`
    }
    establecerErrores(siguiente)
    return Object.keys(siguiente).length === 0
  }

  async function manejarEnvio(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    establecerError(null)
    if (!vela || !validar()) return
    establecerGuardando(true)
    try {
      await servicioInventario.registrarMovimiento({
        candleId: vela.id,
        type: tipo,
        direction: direccion,
        quantity: cantidadNumerica,
        reason: motivo.trim(),
        note: nota.trim() || undefined,
      })
      alGuardar(
        `Stock de "${vela.name}" actualizado: ${vela.stock} → ${stockPrevio} unidades (${ETIQUETAS_TIPO[tipo].toLowerCase()}).`,
      )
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
      titulo="Registrar movimiento de stock"
      descripcion={
        vela
          ? `${vela.name} · stock actual: ${vela.stock} unidades`
          : 'Selecciona una vela para actualizar su stock.'
      }
      alCerrar={() => {
        if (!guardando) alCerrar()
      }}
      tamano="sm"
      pie={
        <>
          <Boton variante="ghost" onClick={alCerrar} disabled={guardando}>
            Cancelar
          </Boton>
          <Boton type="submit" form="stock-form" cargando={guardando} disabled={!vela}>
            Registrar movimiento
          </Boton>
        </>
      }
    >
      <form id="stock-form" className="form-grid" onSubmit={manejarEnvio} noValidate>
        <div className="segmented form-grid__full" role="group" aria-label="Tipo de movimiento">
          <button
            type="button"
            className={combinarClases('segmented__button', tipo === 'entrada' && 'is-active')}
            onClick={() => establecerTipo('entrada')}
            aria-pressed={tipo === 'entrada'}
          >
            <ArrowUpRight size={15} aria-hidden="true" /> Entrada
          </button>
          <button
            type="button"
            className={combinarClases('segmented__button', tipo === 'salida' && 'is-active')}
            onClick={() => establecerTipo('salida')}
            aria-pressed={tipo === 'salida'}
          >
            <ArrowDownLeft size={15} aria-hidden="true" /> Salida
          </button>
          <button
            type="button"
            className={combinarClases('segmented__button', tipo === 'ajuste' && 'is-active')}
            onClick={() => establecerTipo('ajuste')}
            aria-pressed={tipo === 'ajuste'}
          >
            <Scale size={15} aria-hidden="true" /> Ajuste
          </button>
        </div>

        {tipo === 'ajuste' ? (
          <div className="segmented form-grid__full" role="group" aria-label="Dirección del ajuste">
            <button
              type="button"
              className={combinarClases('segmented__button', direccion === 'sumar' && 'is-active')}
              onClick={() => establecerDireccion('sumar')}
              aria-pressed={direccion === 'sumar'}
            >
              Sumar
            </button>
            <button
              type="button"
              className={combinarClases('segmented__button', direccion === 'restar' && 'is-active')}
              onClick={() => establecerDireccion('restar')}
              aria-pressed={direccion === 'restar'}
            >
              Restar
            </button>
          </div>
        ) : null}

        <Campo
          etiqueta="Cantidad"
          htmlFor="stock-quantity"
          required
          error={errores.quantity}
          className="form-grid__full"
        >
          <input
            id="stock-quantity"
            className="input"
            type="number"
            min="1"
            step="1"
            inputMode="numeric"
            value={cantidad}
            onChange={(evento) => establecerCantidad(evento.target.value)}
            aria-invalid={Boolean(errores.quantity)}
            aria-describedby={errores.quantity ? 'stock-quantity-error' : undefined}
          />
        </Campo>

        <Campo
          etiqueta="Motivo"
          htmlFor="stock-reason"
          required
          error={errores.reason}
          pista="Ej. producción de taller, merma, regalo, corrección de conteo."
          className="form-grid__full"
        >
          <input
            id="stock-reason"
            className="input"
            type="text"
            value={motivo}
            onChange={(evento) => establecerMotivo(evento.target.value)}
            placeholder="Producción de taller"
            aria-invalid={Boolean(errores.reason)}
            aria-describedby={errores.reason ? 'stock-reason-error' : 'stock-reason-hint'}
          />
        </Campo>

        <Campo etiqueta="Nota (opcional)" htmlFor="stock-note" className="form-grid__full">
          <textarea
            id="stock-note"
            className="textarea"
            rows={2}
            maxLength={300}
            value={nota}
            onChange={(evento) => establecerNota(evento.target.value)}
            placeholder="Detalle adicional…"
          />
        </Campo>

        <div className="stock-preview form-grid__full">
          <span>Stock resultante</span>
          <strong className={combinarClases(stockPrevio < 0 && 'is-negative')}>
            {stockPrevio} unidades
          </strong>
        </div>

        {error ? (
          <div className="form-grid__full">
            <AlertaEnLinea tono="error">{error}</AlertaEnLinea>
          </div>
        ) : null}
      </form>
    </Modal>
  )
}
