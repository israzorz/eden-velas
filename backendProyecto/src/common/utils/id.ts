import { randomUUID } from 'crypto';

/** Identificadores compatibles con las columnas CHAR(36) del esquema. */
export function newId(): string {
  return randomUUID();
}
