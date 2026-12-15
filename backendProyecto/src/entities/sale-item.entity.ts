import { Column, Entity, PrimaryColumn } from 'typeorm';
import { decimalTransformer } from './transformers';

@Entity('detalle_ventas')
export class SaleItem {
  @PrimaryColumn({ type: 'char', length: 36 })
  id: string;

  @Column({ name: 'venta_id', type: 'char', length: 36 })
  saleId: string;

  @Column({ name: 'id_vela', type: 'char', length: 36 })
  velaId: string;

  @Column({ name: 'nombre_vela', type: 'varchar', length: 120 })
  nombreVela: string;

  @Column({ name: 'categoria', type: 'varchar', length: 30 })
  category: string;

  @Column({ name: 'cantidad', type: 'int' })
  quantity: number;

  @Column({ name: 'precio_unitario', type: 'decimal', precision: 10, scale: 2, transformer: decimalTransformer })
  unitPrice: number;

  @Column({ name: 'subtotal', type: 'decimal', precision: 10, scale: 2, transformer: decimalTransformer })
  subtotal: number;
}
