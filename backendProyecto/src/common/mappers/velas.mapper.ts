import type { Vela, VelaIllustration } from '../../entities';
import { toIso } from '../utils/dates';
import { toApiCategory, type VelaCategory } from '../utils/category';
import { toPublicImageUrl } from '../utils/image-storage';

export interface VelaDto {
  id: string;
  name: string;
  aroma: string;
  category: VelaCategory;
  description: string;
  notes: string[];
  price: number;
  stock: number;
  minStock: number;
  weightGrams: number;
  burnHours: number;
  color: string;
  illustration: VelaIllustration;
  imageUrl: string | null;
  featured: boolean;
  active: boolean;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export function toVelaDto(vela: Vela): VelaDto {
  return {
    id: vela.id,
    name: vela.name,
    aroma: vela.aroma,
    category: toApiCategory(vela.category),
    description: vela.description,
    notes: Array.isArray(vela.notes) ? vela.notes : [],
    price: Number(vela.price),
    stock: vela.stock,
    minStock: vela.minStock,
    weightGrams: vela.weightGrams,
    burnHours: vela.burnHours,
    color: vela.color,
    illustration: vela.illustration,
    imageUrl: toPublicImageUrl(vela.imageUrl),
    featured: Boolean(vela.featured),
    active: Boolean(vela.active),
    deletedAt: toIso(vela.deletedAt),
    createdAt: toIso(vela.createdAt) as string,
    updatedAt: toIso(vela.updatedAt) as string,
  };
}
