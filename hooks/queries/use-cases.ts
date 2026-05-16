'use client'

import { queryKeys } from '@/lib/react-query/keys'
import { usePaginatedApiQuery, flattenPages, pageMeta } from '@/lib/react-query/infinite'
import type { CaseListRow } from '@/lib/data/cases'

export type { CaseListRow }

export function useCasesInfiniteQuery(enabled = true) {
  const query = usePaginatedApiQuery<CaseListRow>({
    queryKey: queryKeys.cases.all,
    path: '/api/cases',
    enabled,
  })

  const cases = flattenPages(query.data?.pages)
  const meta = pageMeta(query.data?.pages)

  return { ...query, cases, ...meta }
}

/** @deprecated Use useCasesInfiniteQuery */
export function useCasesQuery(enabled = true) {
  const { cases, isLoading, isFetching, isError, error } = useCasesInfiniteQuery(enabled)
  return { data: cases, isLoading, isFetching, isError, error }
}
