import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsEmail,
  IsIn,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
import { IsStrongPassword } from '../../../common/validators/is-strong-password.decorator';
import { ToBoolean, Trim } from '../../../common/validators/transforms';
import type { UserAccountStatus, UserRole } from '../../../entities';

export class ListUsersQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsIn(['owner', 'seller'], { message: 'El rol no es válido.' })
  role?: UserRole;

  @IsOptional()
  @IsString()
  @MaxLength(120, { message: 'La búsqueda es demasiado larga.' })
  search?: string;

  @IsOptional()
  @ToBoolean()
  @IsBoolean({ message: 'El filtro activo debe ser true o false.' })
  active?: boolean;

  @IsOptional()
  @IsIn(['pending', 'approved', 'rejected'], { message: 'El estado de cuenta no es válido.' })
  status?: UserAccountStatus;
}

export class CreateUserDto {
  @Trim()
  @Transform(({ value }) => (typeof value === 'string' ? value.toLowerCase() : value))
  @IsString({ message: 'El usuario es obligatorio.' })
  @Matches(/^[a-z0-9._-]{3,24}$/, {
    message:
      'El usuario debe tener entre 3 y 24 caracteres: minúsculas, números, punto, guion o guion bajo.',
  })
  username: string;

  @Trim()
  @IsString({ message: 'Escribe el nombre completo de la vendedora.' })
  @MinLength(3, { message: 'Escribe el nombre completo de la vendedora.' })
  @MaxLength(120, { message: 'El nombre no puede superar los 120 caracteres.' })
  fullName: string;

  @Trim()
  @Transform(({ value }) => (typeof value === 'string' ? value.toLowerCase() : value))
  @IsEmail({}, { message: 'Escribe un correo electrónico válido.' })
  @MaxLength(150, { message: 'El correo no puede superar los 150 caracteres.' })
  email: string;

  @IsString({ message: 'La clave es obligatoria.' })
  @IsStrongPassword()
  @MaxLength(200, { message: 'La clave es demasiado larga.' })
  password: string;

  @IsOptional()
  @IsIn(['seller'], { message: 'Solo se pueden crear cuentas de vendedora.' })
  role?: 'seller';

  @IsOptional()
  @ToBoolean()
  @IsBoolean({ message: 'El campo activo debe ser true o false.' })
  active?: boolean;

  @IsOptional()
  @IsIn(['pending', 'approved', 'rejected'], { message: 'El estado de cuenta no es válido.' })
  status?: UserAccountStatus;
}

export class UpdateUserDto {
  @IsOptional()
  @Trim()
  @Transform(({ value }) => (typeof value === 'string' ? value.toLowerCase() : value))
  @Matches(/^[a-z0-9._-]{3,24}$/, {
    message:
      'El usuario debe tener entre 3 y 24 caracteres: minúsculas, números, punto, guion o guion bajo.',
  })
  username?: string;

  @IsOptional()
  @Trim()
  @IsString()
  @MinLength(3, { message: 'Escribe el nombre completo de la vendedora.' })
  @MaxLength(120, { message: 'El nombre no puede superar los 120 caracteres.' })
  fullName?: string;

  @IsOptional()
  @Trim()
  @Transform(({ value }) => (typeof value === 'string' ? value.toLowerCase() : value))
  @IsEmail({}, { message: 'Escribe un correo electrónico válido.' })
  @MaxLength(150, { message: 'El correo no puede superar los 150 caracteres.' })
  email?: string;

  @IsOptional()
  @IsString()
  @IsStrongPassword()
  @MaxLength(200, { message: 'La clave es demasiado larga.' })
  password?: string;

  @IsOptional()
  @ToBoolean()
  @IsBoolean({ message: 'El campo activo debe ser true o false.' })
  active?: boolean;

  @IsOptional()
  @IsIn(['pending', 'approved', 'rejected'], { message: 'El estado de cuenta no es válido.' })
  status?: UserAccountStatus;
}

export class SetActiveDto {
  @ToBoolean()
  @IsBoolean({ message: 'El campo activo debe ser true o false.' })
  active: boolean;
}

export class SetAccountStatusDto {
  @IsIn(['pending', 'approved', 'rejected'], { message: 'Estado de cuenta no válido.' })
  status: UserAccountStatus;
}
