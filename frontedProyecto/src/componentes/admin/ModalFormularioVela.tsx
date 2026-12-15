import { ImagePlus, Trash2 } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { IlustracionVela } from '../catalogo/IlustracionVela'
import { servicioVelas, aErrorServicio } from '../../servicios'
import {
  CATEGORIAS_VELA,
  ILUSTRACIONES_VELA,
  type CategoriaVela,
  type VelaDTO,
  type IlustracionVela as VarianteIlustracionVela,
  type EntradaCrearVela,
} from '../../tipos'
import {
  EXTENSIONES_IMAGEN_ACEPTADAS,
  procesarImagenVela,
} from '../../utilidades/imagen'
import { aEntero, aNumero } from '../../utilidades/validacion'
import { Boton } from '../interfaz/Boton'
import { Campo } from '../interfaz/Campo'
import { Modal } from '../interfaz/Modal'
import { AlertaEnLinea } from '../interfaz/Estados'

interface PropiedadesModalFormularioVela {
  abierto: boolean
  vela: VelaDTO | null
  alCerrar: () => void
  alGuardar: (mensaje: string) => void
}

interface ErroresFormulario {
  name?: string
  aroma?: string
  description?: string
  notes?: string
  price?: string
  stock?: string
  minStock?: string
  weightGrams?: string
  burnHours?: string
  color?: string
  state?: string
}

const ETIQUETAS_ILUSTRACION: Record<VarianteIlustracionVela, string> = {
  jar: 'Frasco de vidrio',
  single: 'Vela única',
  trio: 'Trío de velas',
}

export function ModalFormularioVela({ abierto, vela, alCerrar, alGuardar }: PropiedadesModalFormularioVela) {
  const [nombre, establecerNombre] = useState('')
  const [aroma, establecerAroma] = useState('')
  const [categoria, establecerCategoria] = useState<CategoriaVela>('Relajante')
  const [descripcion, establecerDescripcion] = useState('')
  const [notas, establecerNotas] = useState('')
  const [precio, establecerPrecio] = useState('')
  const [existencias, establecerExistencias] = useState('')
  const [stockMinimo, establecerStockMinimo] = useState('6')
  const [pesoGramos, establecerPesoGramos] = useState('240')
  const [horasQuemado, establecerHorasQuemado] = useState('45')
  const [color, establecerColor] = useState('#b46f52')
  const [ilustracion, establecerIlustracion] = useState<VarianteIlustracionVela>('jar')
  const [urlImagen, establecerUrlImagen] = useState<string | null>(null)
  const [errorImagen, establecerErrorImagen] = useState<string | null>(null)
  const [procesandoImagen, establecerProcesandoImagen] = useState(false)
  const [destacada, establecerDestacada] = useState(false)
  const [activo, establecerActivo] = useState(true)
  const [errores, establecerErrores] = useState<ErroresFormulario>({})
  const [error, establecerError] = useState<string | null>(null)
  const [guardando, establecerGuardando] = useState(false)

  useEffect(() => {
    if (!abierto) return
    establecerNombre(vela?.name ?? '')
    establecerAroma(vela?.aroma ?? '')
    establecerCategoria(vela?.category ?? 'Relajante')
    establecerDescripcion(vela?.description ?? '')
    establecerNotas(vela?.notes.join(', ') ?? '')
    establecerPrecio(vela ? String(vela.price) : '')
    establecerExistencias(vela ? String(vela.stock) : '')
    establecerStockMinimo(vela ? String(vela.minStock) : '6')
    establecerPesoGramos(vela ? String(vela.weightGrams) : '240')
    establecerHorasQuemado(vela ? String(vela.burnHours) : '45')
    establecerColor(vela?.color ?? '#b46f52')
    establecerIlustracion(vela?.illustration ?? 'jar')
    establecerUrlImagen(vela?.imageUrl ?? null)
    establecerErrorImagen(null)
    establecerDestacada(vela?.featured ?? false)
    establecerActivo(vela?.active ?? true)
    establecerErrores({})
    establecerError(null)
    establecerGuardando(false)
  }, [abierto, vela])

  async function manejarCambioImagen(archivo: File | undefined) {
    if (!archivo) return
    establecerErrorImagen(null)
    establecerProcesandoImagen(true)
    try {
      establecerUrlImagen(await procesarImagenVela(archivo))
    } catch (causa) {
      establecerErrorImagen(causa instanceof Error ? causa.message : 'No pudimos procesar la imagen.')
    } finally {
      establecerProcesandoImagen(false)
    }
  }

  function validar(): boolean {
    const siguiente: ErroresFormulario = {}
    if (nombre.trim().length < 2) siguiente.name = 'Escribe el nombre de la vela.'
    if (aroma.trim().length < 2) siguiente.aroma = 'Describe el aroma principal.'
    if (descripcion.trim().length < 20) {
      siguiente.description = 'La descripción debe tener al menos 20 caracteres.'
    }
    const listaNotas = notas
      .split(',')
      .map((nota) => nota.trim())
      .filter(Boolean)
    if (listaNotas.length === 0) siguiente.notes = 'Agrega al menos una nota separada por comas.'
    const valorPrecio = aNumero(precio)
    if (!Number.isFinite(valorPrecio) || valorPrecio <= 0) {
      siguiente.price = 'Ingresa un precio mayor a 0 Bs.'
    }
    const valorStock = aEntero(existencias)
    if (!Number.isInteger(valorStock) || valorStock < 0) {
      siguiente.stock = 'El stock debe ser un entero igual o mayor a 0.'
    }
    const valorMinimo = aEntero(stockMinimo)
    if (!Number.isInteger(valorMinimo) || valorMinimo < 0) {
      siguiente.minStock = 'El stock mínimo debe ser un entero igual o mayor a 0.'
    }
    const valorPeso = aEntero(pesoGramos)
    if (!Number.isInteger(valorPeso) || valorPeso < 20) {
      siguiente.weightGrams = 'El peso debe ser un entero de al menos 20 g.'
    }
    const valorQuemado = aEntero(horasQuemado)
    if (!Number.isInteger(valorQuemado) || valorQuemado < 1) {
      siguiente.burnHours = 'Indica al menos 1 hora de quemado.'
    }
    if (!/^#[0-9a-fA-F]{6}$/.test(color)) {
      siguiente.color = 'Elige un color válido.'
    }
    if (destacada && !activo) {
      siguiente.state = 'Una vela inactiva no puede estar destacada: actívala o quita el destacado.'
    }
    establecerErrores(siguiente)
    return Object.keys(siguiente).length === 0
  }

  async function manejarEnvio(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    establecerError(null)
    if (!validar()) return

    const carga: EntradaCrearVela = {
      name: nombre.trim(),
      aroma: aroma.trim(),
      category: categoria,
      description: descripcion.trim(),
      notes: notas
        .split(',')
        .map((nota) => nota.trim())
        .filter(Boolean),
      price: aNumero(precio),
      stock: aEntero(existencias),
      minStock: aEntero(stockMinimo),
      weightGrams: aEntero(pesoGramos),
      burnHours: aEntero(horasQuemado),
      color,
      illustration: ilustracion,
      imageUrl: urlImagen,
      featured: destacada,
      active: activo,
    }

    establecerGuardando(true)
    try {
      if (vela) {
        await servicioVelas.actualizar(vela.id, carga)
        alGuardar(`La vela "${carga.name}" se actualizó correctamente.`)
      } else {
        await servicioVelas.crear(carga)
        alGuardar(`La vela "${carga.name}" se agregó al catálogo.`)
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
      titulo={vela ? 'Editar vela' : 'Nueva vela'}
      descripcion={
        vela
          ? 'Actualiza la información del catálogo y del inventario.'
          : 'Completa la ficha para sumar una nueva vela al catálogo.'
      }
      alCerrar={() => {
        if (!guardando) alCerrar()
      }}
      tamano="lg"
      pie={
        <>
          <Boton variante="ghost" onClick={alCerrar} disabled={guardando}>
            Cancelar
          </Boton>
          <Boton type="submit" form="candle-form" cargando={guardando}>
            {vela ? 'Guardar cambios' : 'Crear vela'}
          </Boton>
        </>
      }
    >
      <form id="candle-form" className="form-grid" onSubmit={manejarEnvio} noValidate>
        <div
          className="candle-form__preview form-grid__full"
          style={{
            background: `linear-gradient(150deg, ${color}4d, #fffdf8)`,
          }}
        >
          {urlImagen ? (
            <img className="candle-form__photo" src={urlImagen} alt={`Foto de ${nombre || 'la vela'}`} />
          ) : (
            <IlustracionVela ilustracion={ilustracion} color={color} />
          )}
          <div>
            <p className="eyebrow">Vista previa</p>
            <strong>{nombre || 'Nombre de la vela'}</strong>
            <span>{aroma || 'Aroma principal'}</span>
            <small>{urlImagen ? 'Foto personalizada' : ETIQUETAS_ILUSTRACION[ilustracion]}</small>
          </div>
        </div>

        <Campo
          etiqueta="Nombre"
          htmlFor="candle-name"
          required
          error={errores.name}
          className="form-grid__full"
        >
          <input
            id="candle-name"
            className="input"
            type="text"
            value={nombre}
            onChange={(evento) => establecerNombre(evento.target.value)}
            placeholder="Ej. Brisa de Lavanda"
            aria-invalid={Boolean(errores.name)}
            aria-describedby={errores.name ? 'candle-name-error' : undefined}
          />
        </Campo>

        <Campo etiqueta="Aroma" htmlFor="candle-aroma" required error={errores.aroma}>
          <input
            id="candle-aroma"
            className="input"
            type="text"
            value={aroma}
            onChange={(evento) => establecerAroma(evento.target.value)}
            placeholder="Ej. Lavanda y hierba buena"
            aria-invalid={Boolean(errores.aroma)}
            aria-describedby={errores.aroma ? 'candle-aroma-error' : undefined}
          />
        </Campo>

        <Campo etiqueta="Categoría" htmlFor="candle-category" required>
          <select
            id="candle-category"
            className="select"
            value={categoria}
            onChange={(evento) => establecerCategoria(evento.target.value as CategoriaVela)}
          >
            {CATEGORIAS_VELA.map((elemento) => (
              <option key={elemento} value={elemento}>
                {elemento}
              </option>
            ))}
          </select>
        </Campo>

        <Campo
          etiqueta="Descripción"
          htmlFor="candle-description"
          required
          error={errores.description}
          className="form-grid__full"
        >
          <textarea
            id="candle-description"
            className="textarea"
            rows={3}
            value={descripcion}
            onChange={(evento) => establecerDescripcion(evento.target.value)}
            placeholder="Describe el aroma, el momento de uso y el formato de la vela."
            aria-invalid={Boolean(errores.description)}
            aria-describedby={errores.description ? 'candle-description-error' : undefined}
          />
        </Campo>

        <Campo
          etiqueta="Notas aromáticas"
          htmlFor="candle-notes"
          required
          error={errores.notes}
          pista="Sepáralas con comas. Ej. Lavanda, hierba buena, manzanilla."
          className="form-grid__full"
        >
          <input
            id="candle-notes"
            className="input"
            type="text"
            value={notas}
            onChange={(evento) => establecerNotas(evento.target.value)}
            placeholder="Lavanda, hierba buena, manzanilla"
            aria-invalid={Boolean(errores.notes)}
            aria-describedby={errores.notes ? 'candle-notes-error' : 'candle-notes-hint'}
          />
        </Campo>

        <Campo etiqueta="Precio (Bs)" htmlFor="candle-price" required error={errores.price}>
          <input
            id="candle-price"
            className="input"
            type="number"
            min="0.01"
            step="0.01"
            inputMode="decimal"
            value={precio}
            onChange={(evento) => establecerPrecio(evento.target.value)}
            placeholder="65.00"
            aria-invalid={Boolean(errores.price)}
            aria-describedby={errores.price ? 'candle-price-error' : undefined}
          />
        </Campo>

        <Campo etiqueta="Stock (unidades)" htmlFor="candle-stock" required error={errores.stock}>
          <input
            id="candle-stock"
            className="input"
            type="number"
            min="0"
            step="1"
            inputMode="numeric"
            value={existencias}
            onChange={(evento) => establecerExistencias(evento.target.value)}
            placeholder="24"
            aria-invalid={Boolean(errores.stock)}
            aria-describedby={errores.stock ? 'candle-stock-error' : undefined}
          />
        </Campo>

        <Campo
          etiqueta="Stock mínimo"
          htmlFor="candle-minstock"
          required
          error={errores.minStock}
          pista="Alerta de inventario cuando el stock llega a este valor."
        >
          <input
            id="candle-minstock"
            className="input"
            type="number"
            min="0"
            step="1"
            inputMode="numeric"
            value={stockMinimo}
            onChange={(evento) => establecerStockMinimo(evento.target.value)}
            placeholder="6"
            aria-invalid={Boolean(errores.minStock)}
            aria-describedby={errores.minStock ? 'candle-minstock-error' : 'candle-minstock-hint'}
          />
        </Campo>

        <Campo etiqueta="Peso (g)" htmlFor="candle-weight" required error={errores.weightGrams}>
          <input
            id="candle-weight"
            className="input"
            type="number"
            min="20"
            step="1"
            inputMode="numeric"
            value={pesoGramos}
            onChange={(evento) => establecerPesoGramos(evento.target.value)}
            aria-invalid={Boolean(errores.weightGrams)}
            aria-describedby={errores.weightGrams ? 'candle-weight-error' : undefined}
          />
        </Campo>

        <Campo
          etiqueta="Horas de quemado"
          htmlFor="candle-burn"
          required
          error={errores.burnHours}
        >
          <input
            id="candle-burn"
            className="input"
            type="number"
            min="1"
            step="1"
            inputMode="numeric"
            value={horasQuemado}
            onChange={(evento) => establecerHorasQuemado(evento.target.value)}
            aria-invalid={Boolean(errores.burnHours)}
            aria-describedby={errores.burnHours ? 'candle-burn-error' : undefined}
          />
        </Campo>

        <Campo
          etiqueta="Color de la ilustración"
          htmlFor="candle-color"
          error={errores.color}
          pista="Se usa en la tarjeta y en el detalle."
        >
          <div className="color-field">
            <input
              id="candle-color"
              className="color-input"
              type="color"
              value={color}
              onChange={(evento) => establecerColor(evento.target.value)}
              aria-describedby={errores.color ? 'candle-color-error' : 'candle-color-hint'}
            />
            <code className="inline-code">{color}</code>
          </div>
        </Campo>

        <Campo etiqueta="Ilustración" htmlFor="candle-illustration" required>
          <select
            id="candle-illustration"
            className="select"
            value={ilustracion}
            onChange={(evento) =>
              establecerIlustracion(evento.target.value as VarianteIlustracionVela)
            }
          >
            {ILUSTRACIONES_VELA.map((elemento) => (
              <option key={elemento} value={elemento}>
                {ETIQUETAS_ILUSTRACION[elemento]}
              </option>
            ))}
          </select>
        </Campo>

        <Campo
          etiqueta="Imagen de la vela"
          htmlFor="candle-image"
          className="form-grid__full"
          error={errorImagen ?? undefined}
          pista="JPG, PNG o WebP de hasta 4 MB. Se redimensiona en el navegador antes de guardarla."
        >
          <input
            id="candle-image"
            className="input"
            type="file"
            accept={EXTENSIONES_IMAGEN_ACEPTADAS}
            disabled={procesandoImagen}
            aria-describedby="candle-image-hint"
            onChange={(evento) => manejarCambioImagen(evento.target.files?.[0])}
          />
          {urlImagen ? (
            <div className="candle-image-field">
              <img className="candle-image-field__preview" src={urlImagen} alt="Vista previa de la imagen" />
              <div className="candle-image-field__info">
                <strong>Foto lista para guardar</strong>
                <span>{procesandoImagen ? 'Procesando…' : 'Se muestra en la tienda y en el catálogo.'}</span>
              </div>
              <Boton
                variante="ghost"
                tamano="sm"
                icono={<Trash2 size={14} />}
                onClick={() => {
                  establecerUrlImagen(null)
                  establecerErrorImagen(null)
                }}
                disabled={procesandoImagen}
              >
                Quitar imagen
              </Boton>
            </div>
          ) : (
            <p className="candle-image-field__empty">
              <ImagePlus size={15} aria-hidden="true" />
              {procesandoImagen ? 'Procesando la imagen…' : 'Sin imagen: se usa la ilustración de la casa.'}
            </p>
          )}
        </Campo>

        <div className="form-checks form-grid__full">
          <label className="checkbox">
            <input
              type="checkbox"
              checked={destacada}
              onChange={(evento) => establecerDestacada(evento.target.checked)}
            />
            <span>
              <strong>Destacada en el inicio</strong>
              <small>Aparece en la selección de la casa.</small>
            </span>
          </label>
          <label className="checkbox">
            <input
              type="checkbox"
              checked={activo}
              onChange={(evento) => establecerActivo(evento.target.checked)}
            />
            <span>
              <strong>Activa en el catálogo</strong>
              <small>Si la desactivas, deja de mostrarse al público.</small>
            </span>
          </label>
        </div>

        {errores.state ? (
          <div className="form-grid__full">
            <AlertaEnLinea tono="warning">{errores.state}</AlertaEnLinea>
          </div>
        ) : null}

        {error ? (
          <div className="form-grid__full">
            <AlertaEnLinea tono="error">{error}</AlertaEnLinea>
          </div>
        ) : null}
      </form>
    </Modal>
  )
}
