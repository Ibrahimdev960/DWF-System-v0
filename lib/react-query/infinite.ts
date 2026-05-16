'use client'

import { useInfiniteQuery } from '@tanstack/react-query'
import { apiGet } from '@/lib/react-query/fetch'
import { DEFAULT_PAGE_SIZE, type PaginatedResult } from '@/lib/api/pagination'

export function usePaginatedApiQuery<T>({
  queryKey,
  path,
  enabled = true,
  pageSize = DEFAULT_PAGE_SIZE,
}: {
  queryKey: readonly unknown[]
  path: string
  enabled?: boolean
  pageSize?: number
}) {
  return useInfiniteQuery({
    queryKey: [...queryKey, pageSize],
    enabled,
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      apiGet<PaginatedResult<T>>(`${path}?limit=${pageSize}&offset=${pageParam}`),
    getNextPageParam: (last) =>
      last.hasMore ? last.offset + last.limit : undefined,
  })
}

export function flattenPages<T>(pages: PaginatedResult<T>[] | undefined) {
  return pages?.flatMap(p => p.items) ?? []
}

export function pageMeta(pages: PaginatedResult<unknown>[] | undefined) {
  const last = pages?.[pages.length - 1]
  const items = flattenPages(pages)
  return {
    total: last?.total ?? 0,
    hasMore: last?.hasMore ?? false,
    loaded: items.length,
  }
}
