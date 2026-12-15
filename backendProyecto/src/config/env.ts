import * as dotenv from 'dotenv';
import * as path from 'path';

// Cargar .env desde la raíz del proyecto (funciona con nest start y con node dist/main).
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

// La zona horaria del negocio se aplica a todo el proceso antes de usar Date.
process.env.TZ = process.env.TZ || 'America/La_Paz';

function required(name: string): string {
  const value = process.env[name];
  if (value === undefined || value.trim() === '') {
    throw new Error(
      `Falta la variable de entorno ${name}. Revisa tu archivo .env (puedes copiar .env.example).`,
    );
  }
  return value.trim();
}

function optional(name: string, fallback = ''): string {
  const value = process.env[name];
  return value === undefined || value.trim() === '' ? fallback : value.trim();
}

function intValue(name: string, fallback: number): number {
  const raw = optional(name, String(fallback));
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error(`La variable ${name} debe ser un entero positivo. Valor recibido: "${raw}".`);
  }
  return parsed;
}

function booleanValue(name: string, fallback: boolean): boolean {
  const raw = optional(name, String(fallback)).toLowerCase();
  if (['true', '1', 'yes', 'si', 'sí'].includes(raw)) return true;
  if (['false', '0', 'no'].includes(raw)) return false;
  throw new Error(`La variable ${name} debe ser true o false. Valor recibido: "${raw}".`);
}

const nodeEnv = optional('NODE_ENV', 'development');
const jwtSecret = required('JWT_SECRET');
if (jwtSecret.length < 16) {
  throw new Error('JWT_SECRET debe tener al menos 16 caracteres para ser seguro.');
}

const port = intValue('PORT', 3000);
const dbPort = intValue('DB_PORT', 3306);

// Algunos hosts (EthioDeploy, Render, Railway…) inyectan la base de datos
// completa en una sola variable `DATABASE_URL` (mysql://user:pass@host:3306/db).
// Si existe, no se exigen las variables DB_*; en local se usan del .env.
const databaseUrl = optional('DATABASE_URL');
const dbHost = databaseUrl ? '' : required('DB_HOST');
const dbUsername = databaseUrl ? '' : required('DB_USERNAME');
const dbPassword = databaseUrl ? '' : required('DB_PASSWORD');
const dbDatabase = databaseUrl ? '' : required('DB_DATABASE');

const corsOrigins = optional(
  'CORS_ORIGINS',
  'http://localhost:5173,http://127.0.0.1:5173',
)
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

export const env = {
  nodeEnv,
  isProduction: nodeEnv === 'production',
  isDemo: nodeEnv === 'demo',
  port,
  tz: optional('TZ', 'America/La_Paz'),

  databaseUrl,
  dbHost,
  dbPort,
  dbUsername,
  dbPassword,
  dbDatabase,

  jwtSecret,
  jwtExpiresIn: optional('JWT_EXPIRES_IN', '8h'),

  turnstileSecretKey: optional('TURNSTILE_SECRET_KEY'),

  mailEnabled: booleanValue('MAIL_ENABLED', false),
  mailHost: optional('MAIL_HOST'),
  mailPort: intValue('MAIL_PORT', 587),
  mailSecure: booleanValue('MAIL_SECURE', false),
  mailUser: optional('MAIL_USER'),
  mailPassword: optional('MAIL_PASSWORD'),
  mailFrom: optional('MAIL_FROM', 'Edén Velas <no-reply@edenvelas.bo>'),
  mailOwnerTo: optional('MAIL_OWNER_TO', 'genesis@edenvelas.bo'),

  corsOrigins,
  publicBaseUrl: optional('PUBLIC_BASE_URL', `http://localhost:${port}`).replace(/\/+$/, ''),
  uploadsDir: path.resolve(process.cwd(), optional('UPLOADS_DIR', 'uploads')),

  loginMaxAttempts: intValue('LOGIN_MAX_ATTEMPTS', 3),
  loginLockMinutes: intValue('LOGIN_LOCK_MINUTES', 1),
  recoveryCodeTtlMinutes: intValue('RECOVERY_CODE_TTL_MINUTES', 15),
  recoveryMaxAttempts: intValue('RECOVERY_MAX_ATTEMPTS', 5),
} as const;

export type AppEnv = typeof env;
