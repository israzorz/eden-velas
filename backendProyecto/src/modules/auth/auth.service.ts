import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { compare, hash } from 'bcryptjs';
import { randomInt } from 'crypto';
import { IsNull, Repository } from 'typeorm';
import type { AuthUser } from '../../common/interfaces/auth-user.interface';
import { toUserDto, type UserDto } from '../../common/mappers';
import { newId } from '../../common/utils/id';
import { normalizeUsername } from '../../common/utils/password';
import { type RequestMeta } from '../../common/utils/request-meta';
import { truncate } from '../../common/utils/dates';
import { env } from '../../config/env';
import { AccessLog, PasswordRecoveryCode, User } from '../../entities';
import { MailService } from '../mail/mail.service';
import type { LoginDto, RecoveryConfirmDto, RecoveryRequestDto, RegisterDto } from './dto/auth.dto';
import { CaptchaService } from '../captcha/captcha.service';

const BCRYPT_ROUNDS = 10;

export interface AuthSessionDto {
  token: string;
  user: UserDto;
}

export interface RecoveryRequestResultDto {
  identifier: string;
  message: string;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(PasswordRecoveryCode)
    private readonly recoveryCodes: Repository<PasswordRecoveryCode>,
    @InjectRepository(AccessLog) private readonly accessLogs: Repository<AccessLog>,
    private readonly jwtService: JwtService,
    private readonly mailService: MailService,
    private readonly captchaService: CaptchaService,
  ) {}

  async login(input: LoginDto, meta: RequestMeta): Promise<AuthSessionDto> {
    if (!this.captchaService.verificar(input.captchaId, input.captchaAnswer)) {
      throw new UnauthorizedException(
        'El código CAPTCHA no coincide. Revísalo e inténtalo de nuevo.',
      );
    }
    const username = normalizeUsername(input.username);
    if (!username || !input.password) {
      throw new BadRequestException('Ingresa tu usuario y tu clave.');
    }

    const user = await this.users.findOne({ where: { username } });
    const now = new Date();

    if (user?.lockedUntil && user.lockedUntil.getTime() > now.getTime()) {
      throw new ForbiddenException({
        message:
          'La cuenta está bloqueada temporalmente por intentos fallidos. Intenta nuevamente más tarde.',
        lockedUntil: user.lockedUntil.toISOString(),
      });
    }

    const passwordOk = user ? await compare(input.password, user.passwordHash) : false;
    if (!user || !passwordOk) {
      const intentos = await this.registerFailedAttempt(user, username, meta);
      if (!user) throw new UnauthorizedException('Usuario o clave incorrectos.');
      const restantes = Math.max(0, env.loginMaxAttempts - intentos);
      throw new UnauthorizedException(
        restantes > 0
          ? `Usuario o clave incorrectos. Te ${
              restantes === 1 ? 'queda 1 intento' : `quedan ${restantes} intentos`
            } antes de bloquear la cuenta.`
          : 'Usuario o clave incorrectos.',
      );
    }

    if (user.status === 'pending') {
      await this.safeLog(user.id, user.username, 'login_fallido', meta);
      throw new ForbiddenException(
        'Tu cuenta está pendiente de aprobación. La dueña debe aprobarla desde la gestión de vendedoras antes de que puedas iniciar sesión.',
      );
    }
    if (user.status === 'rejected') {
      await this.safeLog(user.id, user.username, 'login_fallido', meta);
      throw new ForbiddenException(
        'Tu cuenta fue rechazada. Comunícate con la dueña de la tienda para más información.',
      );
    }
    if (!user.active) {
      await this.safeLog(user.id, user.username, 'login_fallido', meta);
      throw new ForbiddenException(
        'Esta cuenta está desactivada. Comunícate con la dueña para recuperar el acceso.',
      );
    }

    user.failedAttempts = 0;
    user.lockedUntil = null;
    user.updatedAt = now;
    await this.users.save(user);
    await this.safeLog(user.id, user.username, 'login_exitoso', meta);

    const token = await this.jwtService.signAsync({
      sub: user.id,
      username: user.username,
      role: user.role,
    });
    return { token, user: toUserDto(user) };
  }

  async register(input: RegisterDto, meta: RequestMeta): Promise<{ message: string }> {
    const username = normalizeUsername(input.username);
    const email = input.email.trim().toLowerCase();

    const usernameTaken = await this.users.findOne({ where: { username } });
    if (usernameTaken) {
      throw new ConflictException('Ese nombre de usuario ya está en uso. Elige otro.');
    }
    const emailTaken = await this.users
      .createQueryBuilder('user')
      .where('LOWER(user.email) = :email', { email })
      .getOne();
    if (emailTaken) {
      throw new ConflictException('Ese correo ya está registrado en otra cuenta.');
    }

    const now = new Date();
    const user = this.users.create({
      id: newId(),
      username,
      fullName: input.fullName.trim(),
      email,
      passwordHash: await hash(input.password, BCRYPT_ROUNDS),
      role: 'seller',
      active: true,
      status: 'pending',
      failedAttempts: 0,
      lockedUntil: null,
      deletedAt: null,
      createdAt: now,
      updatedAt: now,
    });
    await this.users.save(user);

    await this.safeLog(user.id, user.username, 'registro', meta);
    await this.mailService.sendRegistrationNotice({
      username: user.username,
      fullName: user.fullName,
      email: user.email,
    });

    return {
      message:
        'Tu solicitud fue enviada. La dueña debe aprobar tu cuenta antes de que puedas iniciar sesión.',
    };
  }

  async logout(user: AuthUser, meta: RequestMeta): Promise<void> {
    await this.safeLog(user.id, user.username, 'logout', meta);
  }

  async me(userId: string): Promise<UserDto> {
    const user = await this.users.findOne({ where: { id: userId } });
    if (!user || user.deletedAt) {
      throw new UnauthorizedException('Tu sesión expiró. Vuelve a iniciar sesión.');
    }
    return toUserDto(user);
  }

  async requestRecovery(
    input: RecoveryRequestDto,
    meta: RequestMeta,
  ): Promise<RecoveryRequestResultDto> {
    const identifier = normalizeUsername(input.identifier);
    if (!identifier) {
      throw new BadRequestException('Escribe tu usuario o tu correo electrónico.');
    }

    const user = await this.users
      .createQueryBuilder('user')
      .where('user.username = :identifier OR LOWER(user.email) = :identifier', { identifier })
      .andWhere('user.deletedAt IS NULL')
      .getOne();

    if (!user) {
      throw new BadRequestException('No encontramos ninguna cuenta con ese usuario. Revisa el usuario escrito.');
    }

    // El código se envía al correo que escriba el usuario en la página, sin
    // comprobar que coincida con el registrado (así se pidió para esta página).
    const correoDestino = input.email?.trim().toLowerCase() || user.email;

    const now = new Date();
    await this.recoveryCodes.update(
      { userId: user.id, usedAt: IsNull() },
      { usedAt: now },
    );

    const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
    const record = this.recoveryCodes.create({
      id: newId(),
      userId: user.id,
      codeHash: await hash(code, BCRYPT_ROUNDS),
      expiresAt: new Date(now.getTime() + env.recoveryCodeTtlMinutes * 60 * 1000),
      usedAt: null,
      attempts: 0,
      createdAt: now,
    });
    await this.recoveryCodes.save(record);
    await this.mailService.sendRecoveryCode({
      to: correoDestino,
      fullName: user.fullName,
      code,
      expiresMinutes: env.recoveryCodeTtlMinutes,
    });
    await this.safeLog(user.id, user.username, 'recuperacion', meta);

    return {
      identifier,
      message: `Enviamos un código de recuperación a ${correoDestino}. Caduca en ${env.recoveryCodeTtlMinutes} minutos y solo puede usarse una vez.`,
    };
  }

  /**
   * Envía la contraseña actual por correo (modo demostración).
   * Almacena temporalmente la contraseña plain text al registrarse.
   */
  async enviarContrasenaPorCorreo(input: { identifier: string }, meta: RequestMeta): Promise<{ message: string }> {
    const identifier = normalizeUsername(input.identifier);
    if (!identifier) {
      throw new BadRequestException('Escribe tu usuario o tu correo electrónico.');
    }

    const user = await this.users
      .createQueryBuilder('user')
      .where('user.username = :identifier OR LOWER(user.email) = :identifier', { identifier })
      .andWhere('user.deletedAt IS NULL')
      .getOne();

    if (!user) {
      // No revelar si el usuario existe o no por seguridad
      return { message: 'Si la cuenta existe, se enviará la contraseña al correo registrado.' };
    }

    // En modo demo, sugerir recuperación con código
    // Ya no se almacenan contraseñas plain text en la base de datos
    return {
      message: 'No se encontró la contraseña almacenada. Te sugerimos usar la recuperación con código.',
    };
  }

  async confirmRecovery(input: RecoveryConfirmDto, meta: RequestMeta): Promise<void> {
    const identifier = normalizeUsername(input.identifier);
    const user = await this.users
      .createQueryBuilder('user')
      .where('user.username = :identifier OR LOWER(user.email) = :identifier', { identifier })
      .andWhere('user.deletedAt IS NULL')
      .getOne();

    if (!user) {
      throw new BadRequestException('El código no es válido o expiró.');
    }

    const record = await this.recoveryCodes.findOne({
      where: { userId: user.id, usedAt: IsNull() },
      order: { createdAt: 'DESC' },
    });
    const now = new Date();
    if (!record || record.expiresAt.getTime() <= now.getTime()) {
      throw new BadRequestException('El código no es válido o expiró.');
    }
    if (record.attempts >= env.recoveryMaxAttempts) {
      throw new BadRequestException(
        'El código superó el número de intentos permitidos. Solicita uno nuevo.',
      );
    }

    const codeOk = await compare(input.code, record.codeHash);
    if (!codeOk) {
      record.attempts += 1;
      await this.recoveryCodes.save(record);
      throw new BadRequestException('El código no es válido o expiró.');
    }

    record.usedAt = now;
    await this.recoveryCodes.save(record);

    user.passwordHash = await hash(input.newPassword, BCRYPT_ROUNDS);
    user.failedAttempts = 0;
    user.lockedUntil = null;
    user.updatedAt = now;
    await this.users.save(user);
    await this.safeLog(user.id, user.username, 'recuperacion', meta);
  }

  private async registerFailedAttempt(
    user: User | null,
    username: string,
    meta: RequestMeta,
  ): Promise<number> {
    if (!user) {
      await this.safeLog(null, username, 'login_fallido', meta);
      return 0;
    }

    user.failedAttempts += 1;
    const now = new Date();
    if (user.failedAttempts >= env.loginMaxAttempts) {
      user.lockedUntil = new Date(now.getTime() + env.loginLockMinutes * 60 * 1000);
      user.updatedAt = now;
      await this.users.save(user);
      await this.safeLog(user.id, user.username, 'bloqueo', meta);
      throw new ForbiddenException({
        message: `La cuenta se bloqueó temporalmente por ${env.loginMaxAttempts} intentos fallidos.`,
        lockedUntil: user.lockedUntil.toISOString(),
      });
    }

    user.updatedAt = now;
    await this.users.save(user);
    await this.safeLog(user.id, user.username, 'login_fallido', meta);
    return user.failedAttempts;
  }

  private async safeLog(
    userId: string | null,
    username: string,
    event: AccessLog['event'],
    meta: RequestMeta,
  ): Promise<void> {
    try {
      const log = this.accessLogs.create({
        id: newId(),
        userId,
        username: truncate(username || 'desconocido', 50),
        event,
        ip: meta.ip,
        browser: meta.browser,
        os: meta.os,
        createdAt: new Date(),
      });
      await this.accessLogs.save(log);
    } catch (error) {
      this.logger.warn(
        `No se pudo registrar el acceso (${event}): ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }
  }
}
