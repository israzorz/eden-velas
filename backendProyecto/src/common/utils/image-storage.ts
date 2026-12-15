import { promises as fs } from 'fs';
import * as path from 'path';
import { randomUUID } from 'crypto';
import { BadRequestException } from '@nestjs/common';
import { env } from '../../config/env';

const DATA_URL_PATTERN = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=\s]+)$/;
const MAX_DATA_URL_LENGTH = 1_500_000;
const EXTENSIONS: Record<string, string> = {
  jpeg: 'jpg',
  png: 'png',
  webp: 'webp',
};

function relativeFromPublic(value: string | null | undefined): string | null {
  if (!value) return null;
  if (value.startsWith('/uploads/')) return value;
  if (value.startsWith(`${env.publicBaseUrl}/uploads/`)) {
    return value.slice(env.publicBaseUrl.length);
  }
  return null;
}

/** Borra un archivo local de uploads (nunca toca rutas externas). */
export async function removeLocalImage(value?: string | null): Promise<void> {
  const relative = relativeFromPublic(value);
  if (!relative) return;
  const root = path.resolve(env.uploadsDir);
  const target = path.resolve(root, relative.replace(/^\/uploads\//, ''));
  if (!target.startsWith(root + path.sep)) return;
  try {
    await fs.unlink(target);
  } catch {
    // Si el archivo ya no existe no es un error para la operación.
  }
}

/**
 * Guarda una imagen enviada como data URL en uploads/velas y devuelve la
 * ruta relativa que se persiste en la base. Si se envía null/'' se elimina la
 * imagen anterior. Las URLs externas se respetan tal cual.
 */
export async function storeVelaImage(
  value: string | null | undefined,
  previous?: string | null,
): Promise<string | null> {
  if (value === undefined) return relativeFromPublic(previous) ?? previous ?? null;
  if (value === null || value.trim() === '') {
    await removeLocalImage(previous);
    return null;
  }

  const trimmed = value.trim();
  if (trimmed.startsWith('data:')) {
    const match = DATA_URL_PATTERN.exec(trimmed);
    if (!match) {
      throw new BadRequestException('La imagen debe ser JPG, PNG o WebP.');
    }
    if (trimmed.length > MAX_DATA_URL_LENGTH) {
      throw new BadRequestException('La imagen es demasiado pesada. Elige una foto más liviana.');
    }
    const extension = EXTENSIONS[match[1]];
    const buffer = Buffer.from(match[2].replace(/\s/g, ''), 'base64');
    if (buffer.length === 0) {
      throw new BadRequestException('No pudimos leer la imagen. Prueba con otra foto.');
    }
    const directory = path.join(env.uploadsDir, 'velas');
    await fs.mkdir(directory, { recursive: true });
    const filename = `${randomUUID()}.${extension}`;
    await fs.writeFile(path.join(directory, filename), buffer);
    await removeLocalImage(previous);
    return `/uploads/velas/${filename}`;
  }

  const relative = relativeFromPublic(trimmed);
  if (relative) return relative;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;

  throw new BadRequestException('La imagen debe ser JPG, PNG o WebP.');
}

/** Convierte la ruta interna en una URL pública que el frontend pueda cargar. */
export function toPublicImageUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  if (value.startsWith('/uploads/')) return `${env.publicBaseUrl}${value}`;
  return value;
}
