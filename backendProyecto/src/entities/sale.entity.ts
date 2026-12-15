import { Column, Entity, PrimaryColumn } from 'typeorm';
import { decimalTransformer } from './transformers';

export type PaymentMethod = 'efectivo' | 'qr' | 'transferencia';
export type SaleStatus = 'completed' | 'voided';

@Entity('ventas')
export class Sale {
  @PrimaryColumn({ type: 'char', length: 36 })
  id: string;

  @Column({ name: 'codigo', type: 'varchar', length: 20, unique: true })
  code: string;

  @Column({ name: 'vendedor_id', type: 'char', length: 36, nullable: true })
  sellerId: string | null;

  @Column({ name: 'vendedor_nombre', type: 'varchar', length: 120 })
  sellerName: string;

  @Column({ name: 'total', type: 'decimal', precision: 10, scale: 2, transformer: decimalTransformer })
  total: number;

  @Column({ name: 'metodo_pago', type: 'enum', enum: ['efectivo', 'qr', 'transferencia'] })
  paymentMethod: PaymentMethod;

  @Column({ name: 'nota', type: 'text', default: '' })
  note: string;

  @Column({ name: 'estado', type: 'enum', enum: ['completed', 'voided'], default: 'completed' })
  status: SaleStatus;

  @Column({ name: 'anulada_en', type: 'datetime', precision: 6, nullable: true })
  voidedAt: Date | null;

  @Column({ name: 'anulada_por', type: 'char', length: 36, nullable: true })
  voidedBy: string | null;

  @Column({ name: 'anulada_por_nombre', type: 'varchar', length: 120, nullable: true })
  voidedByName: string | null;

  @Column({ name: 'creado_en', type: 'datetime', precision: 6 })
  createdAt: Date;
}
