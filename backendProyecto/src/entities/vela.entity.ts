import { Column, Entity, PrimaryColumn } from 'typeorm';
import { booleanTransformer, decimalTransformer } from './transformers';

/** Valores reales del ENUM de la tabla velas en MySQL. */
export type VelaDbCategory =
  | 'citricos'
  | 'amaderados'
  | 'florales'
  | 'especiados'
  | 'dulces'
  | 'herbales';

export type VelaIllustration = 'jar' | 'single' | 'trio';

@Entity('velas')
export class Vela {
  @PrimaryColumn({ type: 'char', length: 36 })
  id: string;

  @Column({ name: 'nombre', type: 'varchar', length: 120 })
  name: string;

  @Column({ name: 'aroma', type: 'varchar', length: 80 })
  aroma: string;

  @Column({ name: 'categoria', type: 'enum', enum: ['citricos', 'amaderados', 'florales', 'especiados', 'dulces', 'herbales'] })
  category: VelaDbCategory;

  @Column({ name: 'descripcion', type: 'text' })
  description: string;

  @Column({ name: 'notas', type: 'json', nullable: true })
  notes: string[] | null;

  @Column({ name: 'precio', type: 'decimal', precision: 10, scale: 2, transformer: decimalTransformer })
  price: number;

  @Column({ name: 'existencias', type: 'int', default: 0 })
  stock: number;

  @Column({ name: 'stock_minimo', type: 'int', default: 0 })
  minStock: number;

  @Column({ name: 'peso_gramos', type: 'int', default: 0 })
  weightGrams: number;

  @Column({ name: 'horas_quemado', type: 'int', default: 0 })
  burnHours: number;

  @Column({ name: 'color', type: 'char', length: 7 })
  color: string;

  @Column({ name: 'ilustracion', type: 'enum', enum: ['jar', 'single', 'trio'], default: 'jar' })
  illustration: VelaIllustration;

  @Column({ name: 'url_imagen', type: 'varchar', length: 255, nullable: true })
  imageUrl: string | null;

  @Column({ name: 'destacada', type: 'tinyint', width: 1, default: 0, transformer: booleanTransformer })
  featured: boolean;

  @Column({ name: 'activa', type: 'tinyint', width: 1, default: 1, transformer: booleanTransformer })
  active: boolean;

  @Column({ name: 'eliminado_en', type: 'datetime', precision: 6, nullable: true })
  deletedAt: Date | null;

  @Column({ name: 'creado_en', type: 'datetime', precision: 6 })
  createdAt: Date;

  @Column({ name: 'actualizado_en', type: 'datetime', precision: 6 })
  updatedAt: Date;
}
