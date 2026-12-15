import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';
import { env } from '../../config/env';

export interface RecoveryMailInput {
  to: string;
  fullName: string;
  code: string;
  expiresMinutes: number;
}

export interface ContrasenaMailInput {
  to: string;
  fullName: string;
  password: string;
}

export interface RegistrationMailInput {
  username: string;
  fullName: string;
  email: string;
}

/**
 * Correo con degradación segura: si MAIL_ENABLED=false o el envío falla, el
 * código se imprime en la consola del backend para poder probar el flujo.
 */
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: Transporter | null = null;

  private getTransporter(): Transporter | null {
    if (!env.mailEnabled || !env.mailHost) return null;
    if (!this.transporter) {
      this.transporter = nodemailer.createTransport({
        host: env.mailHost,
        port: env.mailPort,
        secure: env.mailSecure,
        auth:
          env.mailUser && env.mailPassword
            ? { user: env.mailUser, pass: env.mailPassword }
            : undefined,
      });
    }
    return this.transporter;
  }

  async sendRecoveryCode(input: RecoveryMailInput): Promise<boolean> {
    const subject = 'Edén Velas · Código de recuperación';
    const text = [
      `Hola ${input.fullName},`,
      '',
      `Tu código de recuperación es: ${input.code}`,
      `Vence en ${input.expiresMinutes} minutos y solo puede usarse una vez.`,
      '',
      'Si no solicitaste este cambio, ignora este mensaje.',
      '',
      'Edén Velas',
    ].join('\n');

    const transporter = this.getTransporter();
    if (!transporter) {
      this.logger.warn(
        `MAIL_ENABLED=false. Código de recuperación para ${input.to}: ${input.code} (vence en ${input.expiresMinutes} min).`,
      );
      return false;
    }

    try {
      await transporter.sendMail({
        from: env.mailFrom,
        to: input.to,
        subject,
        text,
      });
      return true;
    } catch (error) {
      this.logger.error(
        `No se pudo enviar el correo a ${input.to}: ${
          error instanceof Error ? error.message : String(error)
        }. Código: ${input.code}`,
      );
      return false;
    }
  }

  async sendContrasenaRecovery(input: ContrasenaMailInput): Promise<boolean> {
    const subject = 'Edén Velas · Recuperación de contraseña (Demo)';
    const text = [
      `Hola ${input.fullName},`,
      '',
      'A continuación, tu contraseña actual para acceder al sistema:',
      '',
      `🔑 ${input.password}`,
      '',
      '⚠️ IMPORTANTE (modo demostración):',
      '  - Esta contraseña se envía en texto plano para efectos de prueba.',
      '  - En producción, las contraseñas siempre se almacenarían como hash.',
      '  - Te recomendamos cambiar tu contraseña después de iniciar sesión.',
      '',
      'Si no solicitaste este cambio, ignora este mensaje.',
      '',
      'Edén Velas',
    ].join('\n');

    const transporter = this.getTransporter();
    if (!transporter) {
      this.logger.warn(
        `MAIL_ENABLED=false. Contraseña de recuperación para ${input.to}: ${input.password}`,
      );
      return false;
    }

    try {
      await transporter.sendMail({
        from: env.mailFrom,
        to: input.to,
        subject,
        text,
      });
      return true;
    } catch (error) {
      this.logger.error(
        `No se pudo enviar el correo a ${input.to}: ${error instanceof Error ? error.message : String(error)}. Contraseña: ${input.password}`,
      );
      return false;
    }
  }

  async sendRegistrationNotice(input: RegistrationMailInput): Promise<boolean> {
    const subject = 'Edén Velas · Nueva solicitud de cuenta';
    const text = [
      'Hola,',
      '',
      'Una vendedora solicitó acceso a la tienda:',
      `  Nombre: ${input.fullName}`,
      `  Usuario: ${input.username}`,
      `  Correo: ${input.email}`,
      '',
      'Ingresa al panel de administración para aprobar o rechazar la cuenta.',
      '',
      'Edén Velas',
    ].join('\n');

    const transporter = this.getTransporter();
    if (!transporter) {
      this.logger.warn(
        `MAIL_ENABLED=false. Nueva solicitud de cuenta: ${input.fullName} (${input.username} · ${input.email}).`,
      );
      return false;
    }

    try {
      await transporter.sendMail({
        from: env.mailFrom,
        to: env.mailOwnerTo,
        subject,
        text,
      });
      return true;
    } catch (error) {
      this.logger.error(
        `No se pudo avisar a la dueña sobre ${input.username}: ${
          error instanceof Error ? error.message : String(error)
        }.`,
      );
      return false;
    }
  }
}
