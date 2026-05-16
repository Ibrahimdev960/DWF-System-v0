'use client'

import { queryKeys } from '@/lib/react-query/keys'
import { usePaginatedApiQuery, flattenPages, pageMeta } from '@/lib/react-query/infinite'

export type CampaignRow = {
  id: string
  title_en: string
  title_ur: string
  status: string
  start_date: string
  collected_amount_pkr: number
  target_amount_pkr: number
  families_helped: number
  target_families: number
  regions?: { name_en: string; name_ur: string } | null
}

export function useCampaignsInfiniteQuery(enabled = true) {
  const query = usePaginatedApiQuery<CampaignRow>({
    queryKey: queryKeys.campaigns.all,
    path: '/api/campaigns',
    enabled,
  })

  const campaigns = flattenPages(query.data?.pages)
  const meta = pageMeta(query.data?.pages)

  return { ...query, campaigns, ...meta }
}

/** @deprecated Use useCampaignsInfiniteQuery */
export function useCampaignsQuery(enabled = true) {
  const { campaigns, isLoading, isFetching, isError, error } = useCampaignsInfiniteQuery(enabled)
  return { data: campaigns, isLoading, isFetching, isError, error }
}
