import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import type { Response } from 'express';

/**
 * Normaliza todos los errores a `{ statusCode, message }`.
 * El frontend acepta `message` como string o string[] y muestra el detalle
 * de class-validator cuando hay varios campos inválidos.
 */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const payload = exception.getResponse();
      let body: Record<string, unknown>;

      if (typeof payload === 'string') {
        body = { statusCode: status, message: payload };
      } else if (payload && typeof payload === 'object') {
        body = { ...(payload as Record<string, unknown>), statusCode: status };
      } else {
        body = { statusCode: status, message: exception.message };
      }

      if (!body.message) body.message = exception.message;
      response.status(status).json(body);
      return;
    }

    if (exception instanceof QueryFailedError) {
      const code = (exception as QueryFailedError & { code?: string }).code;
      if (code === 'ER_DUP_ENTRY') {
        response.status(HttpStatus.CONFLICT).json({
          statusCode: HttpStatus.CONFLICT,
          message: 'Ya existe un registro con esos datos. Revisa el usuario o el correo.',
        });
        return;
      }
      this.logger.error(`Error de base de datos: ${exception.message}`, exception.stack);
      response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'No pudimos completar la operación en la base de datos. Intenta nuevamente.',
      });
      return;
    }

    this.logger.error(
      `Error inesperado: ${exception instanceof Error ? exception.message : String(exception)}`,
      exception instanceof Error ? exception.stack : undefined,
    );
    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'Ocurrió un error inesperado. Intenta nuevamente.',
    });
  }
}
