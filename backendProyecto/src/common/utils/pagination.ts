export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface PaginationMeta {
  page: number;
  pageSize: number;
  totalPages: number;
  skip: number;
}

export function clampPageSize(value: number | undefined, fallback: number): number {
  const size = Number.isFinite(value) ? Math.floor(value as number) : fallback;
  return Math.max(1, Math.min(100, size));
}

/**
 * Calcula la página efectiva (igual que el mock del frontend: si la página
 * solicitada supera el total, se devuelve la última página).
 */
export function resolvePagination(
  total: number,
  page: number | undefined,
  pageSize: number | undefined,
  fallbackPageSize = 20,
): PaginationMeta {
  const safePageSize = clampPageSize(pageSize, fallbackPageSize);
  const totalPages = Math.max(1, Math.ceil(total / safePageSize));
  const requested = Number.isFinite(page) ? Math.floor(page as number) : 1;
  const safePage = Math.max(1, Math.min(totalPages, requested));
  return {
    page: safePage,
    pageSize: safePageSize,
    totalPages,
    skip: (safePage - 1) * safePageSize,
  };
}

export function paginate<T>(
  items: T[],
  page = 1,
  pageSize = 20,
): Paginated<T> {
  const safePageSize = clampPageSize(pageSize, 20);
  const totalPages = Math.max(1, Math.ceil(items.length / safePageSize));
  const safePage = Math.max(1, Math.min(totalPages, Math.floor(page) || 1));
  const start = (safePage - 1) * safePageSize;
  return {
    items: items.slice(start, start + safePageSize),
    total: items.length,
    page: safePage,
    pageSize: safePageSize,
    totalPages,
  };
}

export function buildPage<T>(
  items: T[],
  total: number,
  meta: PaginationMeta,
): Paginated<T> {
  return {
    items,
    total,
    page: meta.page,
    pageSize: meta.pageSize,
    totalPages: meta.totalPages,
  };
}
