import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity('codigos_recuperacion_clave')
export class PasswordRecoveryCode {
  @PrimaryColumn({ type: 'char', length: 36 })
  id: string;

  @Column({ name: 'usuario_id', type: 'char', length: 36 })
  userId: string;

  @Column({ name: 'codigo_hash', type: 'varchar', length: 255 })
  codeHash: string;

  @Column({ name: 'vence_en', type: 'datetime', precision: 6 })
  expiresAt: Date;

  @Column({ name: 'usado_en', type: 'datetime', precision: 6, nullable: true })
  usedAt: Date | null;

  @Column({ name: 'intentos', type: 'int', default: 0 })
  attempts: number;

  @Column({ name: 'creado_en', type: 'datetime', precision: 6 })
  createdAt: Date;
}
