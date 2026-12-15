import { Column, Entity, PrimaryColumn } from 'typeorm';

export type StockMovementType = 'entrada' | 'salida' | 'venta' | 'anulacion' | 'ajuste';

@Entity('movimientos_stock')
export class StockMovement {
  @PrimaryColumn({ type: 'char', length: 36 })
  id: string;

  @Column({ name: 'id_vela', type: 'char', length: 36 })
  velaId: string;

  @Column({ name: 'usuario_id', type: 'char', length: 36, nullable: true })
  userId: string | null;

  @Column({ name: 'tipo', type: 'enum', enum: ['entrada', 'salida', 'venta', 'anulacion', 'ajuste'] })
  type: StockMovementType;

  @Column({ name: 'cantidad', type: 'int' })
  quantity: number;

  @Column({ name: 'variacion', type: 'int' })
  delta: number;

  @Column({ name: 'stock_anterior', type: 'int' })
  previousStock: number;

  @Column({ name: 'stock_nuevo', type: 'int' })
  newStock: number;

  @Column({ name: 'motivo', type: 'varchar', length: 120 })
  reason: string;

  @Column({ name: 'nota', type: 'varchar', length: 255, nullable: true })
  note: string | null;

  @Column({ name: 'creado_en', type: 'datetime', precision: 6 })
  createdAt: Date;
}
