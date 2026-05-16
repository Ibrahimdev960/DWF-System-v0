import type { Database } from '@/lib/supabase/types'
import { createServerClient } from '@/lib/supabase/server'
import { toPaginatedResult, type PaginatedResult } from '@/lib/api/pagination'
import { effectiveCollectedAmountPkr } from '@/lib/funds/campaign-collected'

const CAMPAIGN_SELECT = '*, regions(name_en, name_ur), donations(amount_pkr), distributions(amount_pkr)'

type CampaignRow = Database['public']['Tables']['campaigns']['Row']

type CampaignFetched = CampaignRow & {
  regions?: { name_en: string; name_ur: string } | null
  donations?: { amount_pkr: number | string }[] | null
  distributions?: { amount_pkr: number | string }[] | null
}

/** Campaign row after aggregating donations/distributions into collected_amount_pkr. */
export type CampaignListRow = Omit<CampaignRow, 'collected_amount_pkr'> & {
  collected_amount_pkr: number
  regions?: { name_en: string; name_ur: string } | null
}

function mapCampaignsWithCollected(rows: CampaignFetched[]): CampaignListRow[] {
  return rows.map(row => {
    const { donations, distributions, ...rest } = row
    return {
      ...rest,
      collected_amount_pkr: effectiveCollectedAmountPkr({
        collected_amount_pkr: row.collected_amount_pkr,
        donations,
        distributions,
      }),
    }
  })
}

export async function fetchCampaigns(): Promise<CampaignListRow[]> {
  const supabase = await createServerClient()
  const { data, error } = await supabase
    .from('campaigns')
    .select(CAMPAIGN_SELECT)
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return mapCampaignsWithCollected((data ?? []) as CampaignFetched[])
}

export async function fetchCampaignsPage(
  limit: number,
  offset: number
): Promise<PaginatedResult<CampaignListRow>> {
  const supabase = await createServerClient()
  const { data, error, count } = await supabase
    .from('campaigns')
    .select(CAMPAIGN_SELECT, { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (error) throw new Error(error.message)
  const total = count ?? 0
  return toPaginatedResult(mapCampaignsWithCollected((data ?? []) as CampaignFetched[]), total, limit, offset)
}
