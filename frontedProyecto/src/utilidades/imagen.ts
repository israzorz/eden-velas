/**
 * Procesamiento de imágenes de velas en el navegador.
 *
 * Con FileReader + canvas redimensionamos la foto antes de enviarla al backend
 * como data URL dentro de `imageUrl`, para no superar el límite aceptado por
 * la API.
 */
export const TIPOS_IMAGEN_ACEPTADOS = ['image/jpeg', 'image/png', 'image/webp'] as const

/** Tamaño máximo del archivo original. */
export const MAXIMO_BYTES_IMAGEN = 4 * 1000 * 1000

/** Lado máximo (px) de la imagen redimensionada. */
export const MAXIMA_DIMENSION_IMAGEN = 800

/** Longitud máxima de la data URL aceptada por el backend. */
export const MAXIMA_LONGITUD_IMAGEN = 1_500_000

export const EXTENSIONES_IMAGEN_ACEPTADAS = '.jpg,.jpeg,.png,.webp'

function esTipoAceptado(tipo: string): boolean {
  return (TIPOS_IMAGEN_ACEPTADOS as readonly string[]).includes(tipo)
}

function cargarImagen(direccionImagen: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const imagen = new Image()
    imagen.onload = () => resolve(imagen)
    imagen.onerror = () => reject(new Error('No pudimos leer la imagen seleccionada.'))
    imagen.src = direccionImagen
  })
}

function aUrlDatos(lienzo: HTMLCanvasElement): string {
  const webp = lienzo.toDataURL('image/webp', 0.82)
  if (webp.startsWith('data:image/webp')) return webp
  return lienzo.toDataURL('image/jpeg', 0.85)
}

/**
 * Valida y procesa un archivo: verifica tipo y tamaño, redimensiona a un lado
 * máximo y devuelve una data URL lista para enviar al backend.
 */
export async function procesarImagenVela(archivo: File): Promise<string> {
  if (!esTipoAceptado(archivo.type)) {
    throw new Error('Formato no válido. Usa una imagen JPG, PNG o WebP.')
  }
  if (archivo.size > MAXIMO_BYTES_IMAGEN) {
    throw new Error('La imagen pesa más de 4 MB. Elige una foto más liviana.')
  }

  const urlObjeto = URL.createObjectURL(archivo)
  try {
    const imagen = await cargarImagen(urlObjeto)
    const escala = Math.min(1, MAXIMA_DIMENSION_IMAGEN / Math.max(imagen.naturalWidth, imagen.naturalHeight))
    const ancho = Math.max(1, Math.round(imagen.naturalWidth * escala))
    const alto = Math.max(1, Math.round(imagen.naturalHeight * escala))

    const lienzo = document.createElement('canvas')
    lienzo.width = ancho
    lienzo.height = alto
    const contexto = lienzo.getContext('2d')
    if (!contexto) throw new Error('Tu navegador no permite procesar imágenes.')
    contexto.drawImage(imagen, 0, 0, ancho, alto)

    const urlDatos = aUrlDatos(lienzo)
    if (urlDatos.length > MAXIMA_LONGITUD_IMAGEN) {
      throw new Error('La imagen sigue siendo muy pesada. Prueba con otra foto.')
    }
    return urlDatos
  } finally {
    URL.revokeObjectURL(urlObjeto)
  }
}
