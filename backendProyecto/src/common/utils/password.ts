export const PASSWORD_MIN_LENGTH = 8;
const SYMBOL_PATTERN = /[^\p{L}\p{N}\s]/u;

export interface PasswordRule {
  id: 'length' | 'upper' | 'lower' | 'number' | 'symbol';
  label: string;
  passed: boolean;
}

/** Misma política que el frontend (src/utils/password.ts). */
export function evaluatePassword(password: string): PasswordRule[] {
  return [
    {
      id: 'length',
      label: `Mínimo ${PASSWORD_MIN_LENGTH} caracteres`,
      passed: password.length >= PASSWORD_MIN_LENGTH,
    },
    { id: 'upper', label: 'Una mayúscula', passed: /[A-ZÁÉÍÓÚÑ]/.test(password) },
    { id: 'lower', label: 'Una minúscula', passed: /[a-záéíóúñ]/.test(password) },
    { id: 'number', label: 'Un número', passed: /\d/.test(password) },
    { id: 'symbol', label: 'Un símbolo', passed: SYMBOL_PATTERN.test(password) },
  ];
}

export function isStrongPassword(password: string): boolean {
  return evaluatePassword(password).every((rule) => rule.passed);
}

export function normalizeUsername(value: string): string {
  return value.trim().toLowerCase();
}

export function isValidUsername(value: string): boolean {
  return /^[a-z0-9._-]{3,24}$/.test(value.trim());
}
