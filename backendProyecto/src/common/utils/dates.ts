import { BadRequestException } from '@nestjs/common';

export function parseIsoDate(value: string | undefined, label: string): Date | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new BadRequestException(`${label} no es válida.`);
  }
  return date;
}

export function toIso(value: Date | null | undefined): string | null {
  return value ? value.toISOString() : null;
}

export function truncate(value: string, max: number): string {
  return value.length > max ? value.slice(0, max) : value;
}
