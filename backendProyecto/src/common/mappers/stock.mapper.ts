import type { Vela, StockMovement, StockMovementType } from '../../entities';
import { toIso } from '../utils/dates';
import { toApiCategory, type VelaCategory } from '../utils/category';
import { toPublicImageUrl } from '../utils/image-storage';

export type StockLevel = 'normal' | 'bajo' | 'agotado';

export interface StockStatusDto {
  id: string;
  name: string;
  category: VelaCategory;
  color: string;
  illustration: Vela['illustration'];
  imageUrl: string | null;
  active: boolean;
  deletedAt: string | null;
  stock: number;
  minStock: number;
  state: StockLevel;
}

export interface StockMovementDto {
  id: string;
  candleId: string;
  candleName: string;
  type: StockMovementType;
  quantity: number;
  delta: number;
  previousStock: number;
  newStock: number;
  reason: string;
  note?: string;
  userId?: string;
  userName?: string;
  createdAt: string;
}

export function stockLevelOf(vela: Pick<Vela, 'stock' | 'minStock'>): StockLevel {
  if (vela.stock <= 0) return 'agotado';
  if (vela.stock <= vela.minStock) return 'bajo';
  return 'normal';
}

export function toStockStatusDto(vela: Vela): StockStatusDto {
  return {
    id: vela.id,
    name: vela.name,
    category: toApiCategory(vela.category),
    color: vela.color,
    illustration: vela.illustration,
    imageUrl: toPublicImageUrl(vela.imageUrl),
    active: Boolean(vela.active),
    deletedAt: toIso(vela.deletedAt),
    stock: vela.stock,
    minStock: vela.minStock,
    state: stockLevelOf(vela),
  };
}

export function toStockMovementDto(
  movement: StockMovement,
  candleName: string,
  userName?: string | null,
): StockMovementDto {
  return {
    id: movement.id,
    candleId: movement.velaId,
    candleName,
    type: movement.type,
    quantity: movement.quantity,
    delta: movement.delta,
    previousStock: movement.previousStock,
    newStock: movement.newStock,
    reason: movement.reason,
    note: movement.note ?? undefined,
    userId: movement.userId ?? undefined,
    userName: userName ?? undefined,
    createdAt: toIso(movement.createdAt) as string,
  };
}
