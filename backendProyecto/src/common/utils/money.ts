export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

export function toMoney(value: unknown): number {
  return Math.round(Number(value) * 100) / 100;
}
