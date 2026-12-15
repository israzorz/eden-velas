import { Injectable, Logger } from '@nestjs/common';
import { randomUUID } from 'crypto';

interface CaptchaGuardado {
  codigo: string;
  expiraEn: number;
}

/** El código dura 5 minutos antes de caducar. */
const TTL_MS = 5 * 60 * 1000;
/** Sin caracteres confusos (0/O, 1/I) para que sea reconocible. */
const CARACTERES = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const LONGITUD = 4;

const FONDOS = ['#fdf6ec', '#f3f7fb', '#f8f3fb', '#f2fbf5', '#fdf3f4'];
const TINTAS = ['#8a5a3b', '#2f6f4f', '#4a5b93', '#9a3f5f', '#3f7f9a', '#6b4a8a'];

function entero(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function elegir<T>(lista: readonly T[]): T {
  return lista[entero(0, lista.length - 1)];
}

@Injectable()
export class CaptchaService {
  private readonly logger = new Logger(CaptchaService.name);
  private readonly captchas = new Map<string, CaptchaGuardado>();

  /** Genera un CAPTCHA nuevo: devuelve el id y la imagen en SVG (data URI). */
  generar(): { id: string; imagen: string } {
    this.limpiarExpirados();
    let codigo = '';
    for (let i = 0; i < LONGITUD; i += 1) {
      codigo += CARACTERES.charAt(entero(0, CARACTERES.length - 1));
    }
    const id = randomUUID();
    this.captchas.set(id, { codigo, expiraEn: Date.now() + TTL_MS });
    this.logger.debug(`CAPTCHA generado (${this.captchas.size} activos).`);
    return { id, imagen: this.pintar(codigo) };
  }

  /**
   * Valida la respuesta. El código se consume siempre (un solo uso),
   * tanto si es correcto como si no.
   */
  verificar(id: string | undefined, respuesta: string | undefined): boolean {
    if (!id) return false;
    const guardado = this.captchas.get(id);
    this.captchas.delete(id);
    if (!guardado) {
      this.logger.warn('CAPTCHA inexistente o ya utilizado.');
      return false;
    }
    if (guardado.expiraEn < Date.now()) {
      this.logger.warn('CAPTCHA expirado.');
      return false;
    }
    const esperado = guardado.codigo.toUpperCase();
    const recibido = (respuesta ?? '').trim().toUpperCase();
    return recibido !== '' && recibido === esperado;
  }

  private limpiarExpirados(): void {
    const ahora = Date.now();
    for (const [id, valor] of this.captchas) {
      if (valor.expiraEn < ahora) this.captchas.delete(id);
    }
  }

  /** Dibuja el código con rotación, colores y ruido para dificultar el autocompletado. */
  private pintar(codigo: string): string {
    const ancho = 178;
    const alto = 62;
    const fondo = elegir(FONDOS);
    const paso = ancho / (codigo.length + 1);

    const letras: string[] = [];
    for (let i = 0; i < codigo.length; i += 1) {
      const x = Math.round(paso * (i + 1));
      const y = alto / 2 + entero(-6, 8);
      const rotacion = entero(-24, 24);
      const tinta = elegir(TINTAS);
      const tamano = entero(27, 34);
      letras.push(
        `<text x="${x}" y="${y}" fill="${tinta}" font-family="Georgia, 'Times New Roman', serif" ` +
          `font-size="${tamano}" font-weight="bold" text-anchor="middle" ` +
          `transform="rotate(${rotacion} ${x} ${y})">${codigo[i]}</text>`,
      );
    }

    // Ruido: líneas y puntos que complican el reconocimiento automático.
    const ruido: string[] = [];
    for (let i = 0; i < 4; i += 1) {
      ruido.push(
        `<line x1="${entero(0, ancho)}" y1="${entero(0, alto)}" x2="${entero(0, ancho)}" y2="${entero(
          0,
          alto,
        )}" stroke="${elegir(TINTAS)}" stroke-opacity="0.35" stroke-width="1"/>`,
      );
    }
    for (let i = 0; i < 14; i += 1) {
      ruido.push(
        `<circle cx="${entero(0, ancho)}" cy="${entero(0, alto)}" r="${entero(1, 2)}" fill="${
          elegir(TINTAS)
        }" fill-opacity="0.45"/>`,
      );
    }

    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" width="${ancho}" height="${alto}" ` +
      `viewBox="0 0 ${ancho} ${alto}">` +
      `<rect width="${ancho}" height="${alto}" fill="${fondo}" stroke="#d9cfc0"/>` +
      ruido.join('') +
      letras.join('') +
      `</svg>`;

    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }
}
