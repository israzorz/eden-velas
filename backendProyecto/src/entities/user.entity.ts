import { Column, Entity, PrimaryColumn } from 'typeorm';
import { booleanTransformer } from './transformers';

export type UserRole = 'owner' | 'seller';
export type UserAccountStatus = 'pending' | 'approved' | 'rejected';

@Entity('usuarios')
export class User {
  @PrimaryColumn({ type: 'char', length: 36 })
  id: string;

  @Column({ name: 'nombre_usuario', type: 'varchar', length: 50 })
  username: string;

  @Column({ name: 'nombre_completo', type: 'varchar', length: 120 })
  fullName: string;

  @Column({ name: 'correo', type: 'varchar', length: 150 })
  email: string;

  @Column({ name: 'contrasena_hash', type: 'varchar', length: 255 })
  passwordHash: string;

  @Column({ name: 'rol', type: 'enum', enum: ['owner', 'seller'], default: 'seller' })
  role: UserRole;

  @Column({ name: 'activo', type: 'tinyint', width: 1, default: 1, transformer: booleanTransformer })
  active: boolean;

  @Column({ name: 'estado', type: 'enum', enum: ['pending', 'approved', 'rejected'], default: 'pending' })
  status: UserAccountStatus;

  @Column({ name: 'intentos_fallidos', type: 'int', default: 0 })
  failedAttempts: number;

  @Column({ name: 'bloqueado_hasta', type: 'datetime', precision: 6, nullable: true })
  lockedUntil: Date | null;

  @Column({ name: 'eliminado_en', type: 'datetime', precision: 6, nullable: true })
  deletedAt: Date | null;

  @Column({ name: 'creado_en', type: 'datetime', precision: 6 })
  createdAt: Date;

  @Column({ name: 'actualizado_en', type: 'datetime', precision: 6 })
  updatedAt: Date;
}
