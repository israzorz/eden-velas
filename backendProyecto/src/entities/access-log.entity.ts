import { Column, Entity, PrimaryColumn } from 'typeorm';

export type AccessEventType =
  | 'login_exitoso'
  | 'login_fallido'
  | 'logout'
  | 'bloqueo'
  | 'recuperacion'
  | 'registro';

@Entity('registros_acceso')
export class AccessLog {
  @PrimaryColumn({ type: 'char', length: 36 })
  id: string;

  @Column({ name: 'usuario_id', type: 'char', length: 36, nullable: true })
  userId: string | null;

  @Column({ name: 'nombre_usuario', type: 'varchar', length: 50 })
  username: string;

  @Column({ name: 'evento',
    type: 'enum',
    enum: ['login_exitoso', 'login_fallido', 'logout', 'bloqueo', 'recuperacion', 'registro'],
  })
  event: AccessEventType;

  @Column({ name: 'direccion_ip', type: 'varchar', length: 45 })
  ip: string;

  @Column({ name: 'navegador', type: 'varchar', length: 100 })
  browser: string;

  @Column({ name: 'sistema_operativo', type: 'varchar', length: 100 })
  os: string;

  @Column({ name: 'creado_en', type: 'datetime', precision: 6 })
  createdAt: Date;
}
