import { BadRequestException } from '@nestjs/common';
import type { VelaDbCategory } from '../../entities';

/** Categorías que consume el frontend (src/types/vela.ts). */
export const VELA_CATEGORIES = [
  'Relajante',
  'Amaderado',
  'Energizante',
  'Romántico',
  'Floral',
  'Cítrico',
] as const;

export type VelaCategory = (typeof VELA_CATEGORIES)[number];

/**
 * La base de datos existente usa ENUM en minúsculas con otra nomenclatura.
 * Este mapeo mantiene intacto el esquema y expone al frontend exactamente
 * las categorías que ya usa la interfaz.
 */
export const API_TO_DB_CATEGORY: Record<VelaCategory, VelaDbCategory> = {
  Relajante: 'herbales',
  Amaderado: 'amaderados',
  Energizante: 'especiados',
  Romántico: 'dulces',
  Floral: 'florales',
  Cítrico: 'citricos',
};

export const DB_TO_API_CATEGORY: Record<VelaDbCategory, VelaCategory> = {
  herbales: 'Relajante',
  amaderados: 'Amaderado',
  especiados: 'Energizante',
  dulces: 'Romántico',
  florales: 'Floral',
  citricos: 'Cítrico',
};

export function toDbCategory(category: VelaCategory): VelaDbCategory {
  const value = API_TO_DB_CATEGORY[category];
  if (!value) {
    throw new BadRequestException('Selecciona una categoría válida.');
  }
  return value;
}

export function toApiCategory(category: string): VelaCategory {
  return DB_TO_API_CATEGORY[category as VelaDbCategory] ?? 'Relajante';
}

export function isVelaCategory(value: unknown): value is VelaCategory {
  return typeof value === 'string' && (VELA_CATEGORIES as readonly string[]).includes(value);
}
