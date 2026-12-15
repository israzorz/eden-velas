import { Controller, Get } from '@nestjs/common';
import { Public } from './common/decorators/public.decorator';

/**
 * Ruta de salud para el hosting (EthioDeploy). El despliegue solo se publica
 * cuando `GET /health` responde 2xx, así detectan si la API arrancó bien.
 *
 * Va fuera del prefijo global `api` (ver `app.setGlobalPrefix` en main.ts) y
 * es pública para que el guard de JWT no la pida.
 */
@Controller('health')
export class HealthController {
  @Public()
  @Get()
  check(): { status: string } {
    return { status: 'ok' };
  }
}
