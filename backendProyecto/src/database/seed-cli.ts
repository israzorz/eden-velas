import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { AppDataSource } from './data-source';
import { SeedService } from './seed.service';

/**
 * Ejecuta el seeder sin levantar el servidor:
 *   npm run seed
 */
async function main(): Promise<void> {
  const logger = new Logger('SeedCLI');
  await AppDataSource.initialize();
  try {
    const service = new SeedService(AppDataSource);
    const result = await service.run();
    logger.log(
      result.seeded
        ? 'Base de datos sembrada con los datos demo completos.'
        : 'La base ya tenía datos: se verificaron las cuentas base.',
    );
  } finally {
    await AppDataSource.destroy();
  }
}

main().catch((error) => {
  const logger = new Logger('SeedCLI');
  logger.error(
    `No se pudo ejecutar el seeder: ${error instanceof Error ? error.message : String(error)}`,
    error instanceof Error ? error.stack : undefined,
  );
  process.exitCode = 1;
});
