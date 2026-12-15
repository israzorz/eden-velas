/**
 * Utilidades de fecha con la zona horaria del negocio (America/La_Paz).
 * La Paz no aplica horario de verano: UTC-04:00 todo el año.
 * Internamente las fechas viajan como Date (instantes) y se guardan en MySQL
 * como hora local de La Paz (GMT-4): ver `timezone` en database/data-source.ts.
 * Las agrupaciones y etiquetas de reportes también se calculan en hora de La Paz.
 */
export const LA_PAZ_TIME_ZONE = 'America/La_Paz';
export const LA_PAZ_OFFSET_MS = -4 * 60 * 60 * 1000;
/** Offset fijo de la zona del negocio, en el formato que entiende mysql2 ('-04:00'). */
export const LA_PAZ_OFFSET_ISO = '-04:00';
const DAY_MS = 24 * 60 * 60 * 1000;

export interface DateParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

export interface DateRange {
  start: Date;
  end: Date;
  dateKey: string;
}

export function getLaPazParts(date: Date): DateParts {
  const shifted = new Date(date.getTime() + LA_PAZ_OFFSET_MS);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth(),
    day: shifted.getUTCDate(),
    hour: shifted.getUTCHours(),
    minute: shifted.getUTCMinutes(),
    second: shifted.getUTCSeconds(),
  };
}

export function fromLaPazParts(
  year: number,
  monthIndex: number,
  day: number,
  hour = 0,
  minute = 0,
  second = 0,
  millisecond = 0,
): Date {
  return new Date(
    Date.UTC(year, monthIndex, day, hour, minute, second, millisecond) - LA_PAZ_OFFSET_MS,
  );
}

export function laPazDateKey(date: Date): string {
  const { year, month, day } = getLaPazParts(date);
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function todayDateKey(): string {
  return laPazDateKey(new Date());
}

export function laPazDayRange(date: Date = new Date()): DateRange {
  const { year, month, day } = getLaPazParts(date);
  const start = fromLaPazParts(year, month, day, 0, 0, 0, 0);
  const end = new Date(start.getTime() + DAY_MS - 1);
  return { start, end, dateKey: laPazDateKey(date) };
}

export function laPazMonthRange(date: Date = new Date()): DateRange {
  const { year, month } = getLaPazParts(date);
  const start = fromLaPazParts(year, month, 1, 0, 0, 0, 0);
  const nextMonth = fromLaPazParts(year, month + 1, 1, 0, 0, 0, 0);
  const end = new Date(nextMonth.getTime() - 1);
  return { start, end, dateKey: `${year}-${String(month + 1).padStart(2, '0')}` };
}

export function parseDateKey(key: string): { year: number; monthIndex: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);
  if (!match) return null;
  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  const day = Number(match[3]);
  if (monthIndex < 0 || monthIndex > 11 || day < 1 || day > 31) return null;
  const check = fromLaPazParts(year, monthIndex, day, 12);
  const parts = getLaPazParts(check);
  if (parts.year !== year || parts.month !== monthIndex || parts.day !== day) return null;
  return { year, monthIndex, day };
}

export function laPazDayRangeFromKey(key: string): DateRange | null {
  const parts = parseDateKey(key);
  if (!parts) return null;
  const start = fromLaPazParts(parts.year, parts.monthIndex, parts.day, 0, 0, 0, 0);
  const end = new Date(start.getTime() + DAY_MS - 1);
  return { start, end, dateKey: key };
}

export function previousPeriod(start: Date, end: Date): { start: Date; end: Date } {
  const duration = end.getTime() - start.getTime() + 1;
  const previousEnd = new Date(start.getTime() - 1);
  const previousStart = new Date(previousEnd.getTime() - duration + 1);
  return { start: previousStart, end: previousEnd };
}

export function enumerateDateKeys(start: Date, end: Date): string[] {
  const keys: string[] = [];
  const first = laPazDayRange(start).start;
  let cursor = first;
  let guard = 0;
  while (cursor.getTime() <= end.getTime() && guard < 1000) {
    keys.push(laPazDateKey(cursor));
    cursor = new Date(cursor.getTime() + DAY_MS);
    guard += 1;
  }
  return keys;
}

export function dateKeyToDate(key: string): Date {
  const parts = parseDateKey(key);
  if (!parts) return new Date(Number.NaN);
  return fromLaPazParts(parts.year, parts.monthIndex, parts.day, 12);
}

const dateLongFormatter = new Intl.DateTimeFormat('es-BO', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: LA_PAZ_TIME_ZONE,
});

const dateShortFormatter = new Intl.DateTimeFormat('es-BO', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: LA_PAZ_TIME_ZONE,
});

const dayMonthFormatter = new Intl.DateTimeFormat('es-BO', {
  day: 'numeric',
  month: 'short',
  timeZone: LA_PAZ_TIME_ZONE,
});

const monthFormatter = new Intl.DateTimeFormat('es-BO', {
  month: 'long',
  year: 'numeric',
  timeZone: LA_PAZ_TIME_ZONE,
});

export function formatDateKeyLong(key: string): string {
  const date = dateKeyToDate(key);
  return Number.isNaN(date.getTime()) ? key : dateLongFormatter.format(date);
}

export function formatDateKeyShort(key: string): string {
  const date = dateKeyToDate(key);
  return Number.isNaN(date.getTime()) ? key : dayMonthFormatter.format(date);
}

export function formatMonthLabel(iso: string): string {
  const label = monthFormatter.format(new Date(iso));
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function formatHourLabel(hour: number): string {
  return `${String(hour).padStart(2, '0')}:00`;
}

export function isIsoDate(value: string): boolean {
  return !Number.isNaN(Date.parse(value));
}
