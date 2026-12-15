export type ID = string

export interface ConsultaPaginacion {
  page?: number
  pageSize?: number
}

export interface Paginado<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export type CodigoErrorServicio =
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'VALIDATION'
  | 'CONFLICT'
  | 'INSUFFICIENT_STOCK'
  | 'NETWORK'
  | 'UNKNOWN'
