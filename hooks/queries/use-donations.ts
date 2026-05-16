'use client'

import { useInfiniteQuery } from '@tanstack/react-query'
import { queryKeys } from '@/lib/react-query/keys'
import { apiGet } from '@/lib/react-query/fetch'
import { DEFAULT_PAGE_SIZE, type PaginatedResult } from '@/lib/api/pagination'
import type { DonationListRow } from '@/lib/data/donations.types'
import { flattenPages } from '@/lib/react-query/infinite'

type DistributionRow = Record<string, unknown>

export type DonationsSummary = {
  treasuryDonationCount: number
  incomeTotal: number
  distributionCount: number
  distTotal: number
}

type DonationsApiPage = {
  donations: PaginatedResult<DonationListRow>
  distributions: PaginatedResult<DistributionRow>
  summary: DonationsSummary | null
}

export function useDonationsInfiniteQuery(enabled = true) {
  const query = useInfiniteQuery({
    queryKey: queryKeys.donations,
    enabled,
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      apiGet<DonationsApiPage>(`/api/donations?limit=${DEFAULT_PAGE_SIZE}&offset=${pageParam}`),
    getNextPageParam: (last) =>
      last.donations.hasMore ? last.donations.offset + last.donations.limit : undefined,
  })

  const donations = flattenPages(query.data?.pages.map(p => p.donations))
  const lastDonations = query.data?.pages[query.data.pages.length - 1]?.donations
  const firstPage = query.data?.pages[0]
  const distributions = firstPage?.distributions.items ?? []
  const summary = firstPage?.summary ?? null

  return {
    ...query,
    donations,
    distributions,
    summary,
    total: lastDonations?.total ?? 0,
    hasMore: lastDonations?.hasMore ?? false,
    loaded: donations.length,
  }
}

/** @deprecated Use useDonationsInfiniteQuery */
export function useDonationsQuery(enabled = true) {
  const q = useDonationsInfiniteQuery(enabled)
  return {
    data: q.donations.length || q.summary
      ? { donations: q.donations, distributions: q.distributions }
      : undefined,
    isLoading: q.isLoading,
    isFetching: q.isFetching,
    isError: q.isError,
    error: q.error,
  }
}
