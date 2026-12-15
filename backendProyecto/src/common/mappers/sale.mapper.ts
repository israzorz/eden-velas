import type { PaymentMethod, Sale, SaleItem, SaleStatus } from '../../entities';
import { toIso } from '../utils/dates';
import { isVelaCategory, toApiCategory, type VelaCategory } from '../utils/category';

export interface SaleItemDto {
  candleId: string;
  candleName: string;
  category: VelaCategory;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface SaleDto {
  id: string;
  code: string;
  sellerId: string;
  sellerName: string;
  items: SaleItemDto[];
  total: number;
  paymentMethod: PaymentMethod;
  note: string;
  status: SaleStatus;
  createdAt: string;
  voidedAt?: string;
  voidedBy?: string;
  voidedByName?: string;
}

export function saleItemCategory(value: string): VelaCategory {
  return isVelaCategory(value) ? value : toApiCategory(value);
}

export function toSaleItemDto(item: SaleItem): SaleItemDto {
  return {
    candleId: item.velaId,
    candleName: item.nombreVela,
    category: saleItemCategory(item.category),
    quantity: item.quantity,
    unitPrice: Number(item.unitPrice),
    subtotal: Number(item.subtotal),
  };
}

export function toSaleDto(sale: Sale, items: SaleItem[]): SaleDto {
  return {
    id: sale.id,
    code: sale.code,
    sellerId: sale.sellerId ?? '',
    sellerName: sale.sellerName,
    items: items.map(toSaleItemDto),
    total: Number(sale.total),
    paymentMethod: sale.paymentMethod,
    note: sale.note ?? '',
    status: sale.status,
    createdAt: toIso(sale.createdAt) as string,
    voidedAt: toIso(sale.voidedAt) ?? undefined,
    voidedBy: sale.voidedBy ?? undefined,
    voidedByName: sale.voidedByName ?? undefined,
  };
}
