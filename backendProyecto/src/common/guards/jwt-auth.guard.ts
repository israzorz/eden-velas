import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { DataSource } from 'typeorm';
import { env } from '../../config/env';
import { User } from '../../entities';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import type { AuthUser } from '../interfaces/auth-user.interface';

interface JwtPayload {
  sub: string;
  username: string;
  role: string;
}

/**
 * Guard global de autenticación. No usamos passport: verificamos el JWT
 * directamente con JwtService y cargamos el usuario real de la base para que
 * una cuenta desactivada, rechazada o eliminada pierda el acceso de inmediato.
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwtService: JwtService,
    private readonly dataSource: DataSource,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<{
      headers: Record<string, string | undefined>;
      user?: AuthUser;
    }>();

    const header = request.headers.authorization ?? '';
    const [scheme, token] = header.split(' ');
    if (scheme?.toLowerCase() !== 'bearer' || !token) {
      throw new UnauthorizedException('Tu sesión expiró. Vuelve a iniciar sesión.');
    }

    let payload: JwtPayload;
    try {
      payload = await this.jwtService.verifyAsync<JwtPayload>(token, {
        secret: env.jwtSecret,
      });
    } catch {
      throw new UnauthorizedException('Tu sesión expiró. Vuelve a iniciar sesión.');
    }

    const user = await this.dataSource.getRepository(User).findOne({
      where: { id: payload.sub },
    });
    if (!user || user.deletedAt) {
      throw new UnauthorizedException('Tu sesión expiró. Vuelve a iniciar sesión.');
    }
    if (user.status === 'pending') {
      throw new ForbiddenException(
        'Tu cuenta está pendiente de aprobación. La dueña debe aprobarla antes de que puedas iniciar sesión.',
      );
    }
    if (user.status === 'rejected') {
      throw new ForbiddenException(
        'Tu cuenta fue rechazada. Comunícate con la dueña de la tienda para más información.',
      );
    }
    if (!user.active) {
      throw new ForbiddenException(
        'Esta cuenta está desactivada. Comunícate con la dueña para recuperar el acceso.',
      );
    }
    if (user.lockedUntil && user.lockedUntil.getTime() > Date.now()) {
      throw new ForbiddenException({
        message:
          'La cuenta está bloqueada temporalmente por intentos fallidos. Intenta nuevamente más tarde.',
        lockedUntil: user.lockedUntil.toISOString(),
      });
    }

    request.user = {
      id: user.id,
      username: user.username,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      status: user.status,
      active: user.active,
    };
    return true;
  }
}
