export const DEFAULT_PAGE_SIZE = 20
export const MAX_PAGE_SIZE = 50

export type PaginatedResult<T> = {
  items: T[]
  total: number
  limit: number
  offset: number
  hasMore: boolean
}

export function parsePaginationParams(searchParams: URLSearchParams) {
  const rawLimit = parseInt(searchParams.get('limit') ?? String(DEFAULT_PAGE_SIZE), 10)
  const limit = Math.min(
    MAX_PAGE_SIZE,
    Math.max(1, Number.isFinite(rawLimit) ? rawLimit : DEFAULT_PAGE_SIZE)
  )
  const rawOffset = parseInt(searchParams.get('offset') ?? '0', 10)
  const offset = Math.max(0, Number.isFinite(rawOffset) ? rawOffset : 0)
  return { limit, offset }
}

export function toPaginatedResult<T>(
  items: T[],
  total: number,
  limit: number,
  offset: number
): PaginatedResult<T> {
  return {
    items,
    total,
    limit,
    offset,
    hasMore: offset + items.length < total,
  }
}
