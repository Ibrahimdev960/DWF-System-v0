'use client'

import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/lib/react-query/keys'
import { apiGet } from '@/lib/react-query/fetch'

type CampaignRow = {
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

export function useCampaignsQuery() {
  return useQuery({
    queryKey: queryKeys.campaigns.all,
    queryFn: () => apiGet<CampaignRow[]>('/api/campaigns'),
    staleTime: 60 * 1000,
  })
}
