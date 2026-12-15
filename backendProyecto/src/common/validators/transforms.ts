import { Transform } from 'class-transformer';

/** Convierte "true"/"false"/1/0 de query strings a boolean real. */
export function ToBoolean() {
  return Transform(({ value }) => {
    if (value === true || value === 1 || value === '1') return true;
    if (value === false || value === 0 || value === '0') return false;
    if (typeof value === 'string') {
      const normalized = value.trim().toLowerCase();
      if (normalized === 'true') return true;
      if (normalized === 'false') return false;
    }
    return value;
  });
}

/** Recorta espacios de los campos de texto antes de validar. */
export function Trim() {
  return Transform(({ value }) => (typeof value === 'string' ? value.trim() : value));
}

/** Convierte un string vacío en undefined (útil para query params). */
export function EmptyToUndefined() {
  return Transform(({ value }) =>
    typeof value === 'string' && value.trim() === '' ? undefined : value,
  );
}
