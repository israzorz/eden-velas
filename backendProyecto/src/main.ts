import 'reflect-metadata';
import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { env } from './config/env';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const logger = new Logger('Bootstrap');

  app.set('trust proxy', 1);
  // `health` queda fuera del prefijo: la usa el hosting para comprobar que la
  // API está viva (ver HealthController).
  app.setGlobalPrefix('api', { exclude: ['health'] });
  app.enableShutdownHooks();

  app.enableCors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (env.corsOrigins.includes(origin)) return callback(null, true);
      if (
        !env.isProduction &&
        /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)
      ) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
    methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
      stopAtFirstError: true,
      transformOptions: { enableImplicitConversion: false },
    }),
  );

  app.useStaticAssets(env.uploadsDir, { prefix: '/uploads/' });

  // Generar el esquema completo consume memoria. Solo hace falta en desarrollo;
  // en el plan pequeño de producción dejamos libre esa memoria al arrancar.
  if (!env.isProduction) {
    const { DocumentBuilder, SwaggerModule } = await import('@nestjs/swagger');
    const swaggerConfig = new DocumentBuilder()
      .setTitle('Edén Velas API')
      .setDescription(
        'API de la tienda de velas Edén: autenticación, catálogo, inventario, ventas y reportes.',
      )
      .setVersion('1.0')
      .addBearerAuth()
      .build();
    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('api/docs', app, document);
  }

  await app.listen(env.port);
  logger.log(`API disponible en http://localhost:${env.port}/api`);
  logger.log(`Documentación Swagger en http://localhost:${env.port}/api/docs`);
  logger.log(`Entorno: ${env.nodeEnv} · Zona horaria: ${env.tz}`);
}

bootstrap().catch((error) => {
  const logger = new Logger('Bootstrap');
  logger.error(
    `No se pudo iniciar el servidor: ${
      error instanceof Error ? error.message : String(error)
    }`,
    error instanceof Error ? error.stack : undefined,
  );
  process.exitCode = 1;
});
