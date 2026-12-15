/**
 * Datos editables del negocio.
 * Cambia aquí teléfonos, correos, horarios y direcciones: toda la web los consume.
 */
export const NEGOCIO = {
  nombre: 'Edén',
  lema: 'Velas aromáticas artesanales',
  ciudad: 'La Paz',
  pais: 'Bolivia',
  moneda: 'BOB',
  simboloMoneda: 'Bs',
  zonaHoraria: 'America/La_Paz',
  telefono: '+591 700 12 345',
  telefonoHref: '+59170012345',
  correo: 'hola@edenvelas.bo',
  instagram: '@eden.velas',
  anioFundacion: 2019,
  umbralStockBajo: 6,
  tienda: {
    nombre: 'Feria de Alasitas',
    etiqueta: 'Punto de venta',
    direccion: 'Feria de Alasitas, sector Litoral, La Paz, Bolivia',
    direccionCorta: 'Alasitas · sector Litoral',
    horario: 'Lunes a domingo · 09:00 – 19:00',
    nota: 'Puedes probar cada aroma antes de comprar. Lleva tus velas el mismo día.',
  },
  taller: {
    nombre: 'Taller de elaboración',
    etiqueta: 'Taller',
    direccion: 'Av. Eduardo Avaroa, zona Munaypata, La Paz, Bolivia',
    direccionCorta: 'Av. Eduardo Avaroa · Munaypata',
    horario: 'Lunes a sábado · 09:00 – 18:00, con cita previa',
    nota: 'Las visitas al taller se coordinan por teléfono o correo. No es un punto de venta abierto al público.',
  },
  entrega: {
    titulo: 'Sin compras en línea',
    texto: 'Edén es una vitrina. Las velas se compran directamente en la feria o se coordinan en el taller. No hay carrito ni pagos por internet.',
  },
} as const

export const ESTADISTICAS_PORTADA = [
  { valor: '12', etiqueta: 'Aromas' },
  { valor: '240 g', etiqueta: 'Peso promedio' },
  { valor: '45 h', etiqueta: 'De quemado' },
] as const

export const PILARES_ARTESANIA = [
  {
    titulo: 'Cera vegetal de soya',
    texto: 'Elaboradas con cera de soya y algodón, sin parafina, para una llama más limpia y un aroma parejo.',
  },
  {
    titulo: 'Esencias naturales',
    texto: 'Perfumes formulados con aceites esenciales y esencias de origen natural, combinados a mano en lotes pequeños.',
  },
  {
    titulo: 'Lotes pequeños',
    texto: 'Producimos por tandas de 40 piezas para mantener la calidad de cada unidad y el cuidado de cada acabado.',
  },
] as const
