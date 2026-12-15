import { ValueTransformer } from 'typeorm';

/** MySQL devuelve tinyint(1) como 0/1; la API siempre expone boolean. */
export const booleanTransformer: ValueTransformer = {
  to: (value: boolean | null | undefined) => (value === null || value === undefined ? value : value ? 1 : 0),
  from: (value: number | boolean | string | null) =>
    value === null || value === undefined
      ? value
      : value === true || value === 1 || value === '1',
};

/** MySQL devuelve DECIMAL como string; la API siempre expone number. */
export const decimalTransformer: ValueTransformer = {
  to: (value: number | null | undefined) => value,
  from: (value: string | number | null) =>
    value === null || value === undefined ? value : Number(value),
};
