import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { IsStrongPassword } from '../../../common/validators/is-strong-password.decorator';
import { Trim } from '../../../common/validators/transforms';

export class LoginDto {
  @IsString({ message: 'Completa el código CAPTCHA.' })
  @IsNotEmpty({ message: 'Completa el código CAPTCHA.' })
  captchaId: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Escribe el código que ves en la imagen.' })
  @IsNotEmpty({ message: 'Escribe el código que ves en la imagen.' })
  captchaAnswer: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsString({ message: 'Ingresa tu usuario.' })
  @IsNotEmpty({ message: 'Ingresa tu usuario.' })
  @MaxLength(50, { message: 'El usuario no puede superar los 50 caracteres.' })
  username: string;

  @IsString({ message: 'Ingresa tu clave.' })
  @IsNotEmpty({ message: 'Ingresa tu clave.' })
  @MaxLength(200, { message: 'La clave es demasiado larga.' })
  password: string;
}

export class RegisterDto {
  @Trim()
  @Transform(({ value }) => (typeof value === 'string' ? value.toLowerCase() : value))
  @IsString({ message: 'El usuario es obligatorio.' })
  @Matches(/^[a-z0-9._-]{3,24}$/, {
    message:
      'El usuario debe tener entre 3 y 24 caracteres: minúsculas, números, punto, guion o guion bajo.',
  })
  username: string;

  @Trim()
  @IsString({ message: 'Escribe tu nombre completo.' })
  @MinLength(3, { message: 'Escribe tu nombre completo (mínimo 3 caracteres).' })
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
}

export class RecoveryRequestDto {
  @Trim()
  @IsString({ message: 'Escribe tu usuario o tu correo electrónico.' })
  @IsNotEmpty({ message: 'Escribe tu usuario o tu correo electrónico.' })
  @MaxLength(150, { message: 'El identificador es demasiado largo.' })
  identifier: string;

  /** Correo escrito por el usuario: debe coincidir con el registrado en la cuenta. */
  @Trim()
  @Transform(({ value }) => (typeof value === 'string' ? value.toLowerCase() : value))
  @IsOptional()
  @IsEmail({}, { message: 'Escribe un correo electrónico válido.' })
  @MaxLength(150, { message: 'El correo no puede superar los 150 caracteres.' })
  email?: string;
}

export class RecoveryConfirmDto {
  @Trim()
  @IsString({ message: 'Escribe tu usuario o tu correo electrónico.' })
  @IsNotEmpty({ message: 'Escribe tu usuario o tu correo electrónico.' })
  @MaxLength(150, { message: 'El identificador es demasiado largo.' })
  identifier: string;

  @Trim()
  @IsString({ message: 'Escribe el código que recibiste.' })
  @Matches(/^\d{6}$/, { message: 'El código debe tener 6 dígitos.' })
  code: string;

  @IsString({ message: 'La nueva clave es obligatoria.' })
  @IsStrongPassword()
  @MaxLength(200, { message: 'La clave es demasiado larga.' })
  newPassword: string;
}
