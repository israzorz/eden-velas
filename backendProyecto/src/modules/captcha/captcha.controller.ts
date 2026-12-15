import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { Public } from '../../common/decorators/public.decorator';
import { CaptchaService } from './captcha.service';

interface VerificacionCaptchaDTO {
  captchaId?: string;
  respuesta?: string;
}

@Controller('captcha')
export class CaptchaController {
  constructor(private readonly captchaService: CaptchaService) {}

  /** GET /api/captcha -> { id, imagen } (imagen en SVG data URI) */
  @Public()
  @Get()
  obtenerCaptcha(): { id: string; imagen: string } {
    return this.captchaService.generar();
  }

  /**
   * POST /api/captcha/verify -> { valido, mensaje }
   * Acepta el cuerpo JSON { captchaId, respuesta } (y por compatibilidad
   * también los parámetros de consulta).
   */
  @Public()
  @Post('verify')
  verificarCaptcha(
    @Body() body: VerificacionCaptchaDTO,
    @Query('captchaId') idConsulta?: string,
    @Query('respuesta') respuestaConsulta?: string,
  ): { valido: boolean; mensaje: string } {
    const id = body?.captchaId ?? idConsulta;
    const respuesta = body?.respuesta ?? respuestaConsulta;
    const valido = this.captchaService.verificar(id, respuesta);
    return valido
      ? { valido: true, mensaje: 'Verificación exitosa.' }
      : { valido: false, mensaje: 'El código CAPTCHA no coincide. Revísalo e inténtalo de nuevo.' };
  }
}
