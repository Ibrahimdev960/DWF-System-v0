import { createServerClient } from '@/lib/supabase/server'
import { toPaginatedResult, type PaginatedResult } from '@/lib/api/pagination'
import {
  TREASURY_DONATION_CAMPAIGN_IDS,
  type DonationListRow,
} from '@/lib/data/donations.types'

export { TREASURY_DONATION_CAMPAIGN_IDS, type DonationListRow } from '@/lib/data/donations.types'

const DONATION_SELECT = '*, campaigns(title_en, title_ur), regions(name_en)'

export async function fetchDonations() {
  const page = await fetchDonationsPage(1000, 0)
  return page.items
}

export async function fetchDonationsByCampaign(campaignId: string): Promise<DonationListRow[]> {
  const supabase = await createServerClient()
  let query = supabase
    .from('donations')
    .select(DONATION_SELECT)
    .order('receipt_number', { ascending: true })

  if (campaignId === 'uncategorized') {
    query = query.is('campaign_id', null)
  } else {
    query = query.eq('campaign_id', campaignId)
  }

  const { data, error } = await query
  if (error) throw new Error(error.message)
  return (data ?? []) as unknown as DonationListRow[]
}

export async function fetchDonationsPage(
  limit: number,
  offset: number
): Promise<PaginatedResult<DonationListRow>> {
  const supabase = await createServerClient()
  const { data, error, count } = await supabase
    .from('donations')
    .select(DONATION_SELECT, { count: 'exact' })
    .order('donated_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (error) throw new Error(error.message)
  return toPaginatedResult((data ?? []) as unknown as DonationListRow[], count ?? 0, limit, offset)
}

function sumAmountPkr(rows: { amount_pkr: number | string }[] | null) {
  return (rows ?? []).reduce((s, r) => s + Number(r.amount_pkr), 0)
}

export async function fetchDonationsTreasurySummary() {
  const supabase = await createServerClient()
  const treasuryFilter = `receipt_number.like.DWF-CTR-2026-%,campaign_id.in.(${TREASURY_DONATION_CAMPAIGN_IDS.join(',')})`

  const [donationsRes, distributionsRes] = await Promise.all([
    supabase.from('donations').select('amount_pkr').or(treasuryFilter),
    supabase
      .from('distributions')
      .select('amount_pkr')
      .like('notes', '%[مرکزی خزانہ رپورٹ]%'),
  ])

  if (donationsRes.error) throw new Error(donationsRes.error.message)
  if (distributionsRes.error) throw new Error(distributionsRes.error.message)

  const donations = donationsRes.data ?? []
  const distributions = distributionsRes.data ?? []

  return {
    treasuryDonationCount: donations.length,
    incomeTotal: sumAmountPkr(donations),
    distributionCount: distributions.length,
    distTotal: sumAmountPkr(distributions),
  }
}

export async function fetchCentralTreasuryDistributions(limit = 100, offset = 0) {
  const supabase = await createServerClient()
  const { data, error, count } = await supabase
    .from('distributions')
    .select('*, campaigns(title_en, title_ur), regions(name_en, name_ur)', { count: 'exact' })
    .like('notes', '%[مرکزی خزانہ رپورٹ]%')
    .order('distributed_at', { ascending: true })
    .range(offset, offset + limit - 1)

  if (error) throw new Error(error.message)
  const rows = data ?? []
  rows.sort((a, b) => {
    const na = Number(a.notes?.match(/رمضان-(\d+)/)?.[1] ?? 99)
    const nb = Number(b.notes?.match(/رمضان-(\d+)/)?.[1] ?? 99)
    return na - nb
  })
  return toPaginatedResult(rows, count ?? 0, limit, offset)
}
