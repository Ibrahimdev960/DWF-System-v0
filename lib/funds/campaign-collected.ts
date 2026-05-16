/** Sum amounts from nested Supabase rows (donations or distributions). */
export function sumAmountPkrRows(rows: { amount_pkr: number | string }[] | null | undefined) {
  return (rows ?? []).reduce((s, row) => s + Number(row.amount_pkr), 0)
}

type CampaignWithTotals = {
  collected_amount_pkr: number | string
  donations?: { amount_pkr: number | string }[] | null
  distributions?: { amount_pkr: number | string }[] | null
}

/**
 * Donations = funds collected; distributions = funds deployed (e.g. Ramadan aid).
 * Use donations total when present, otherwise distribution total, else stored value.
 */
export function effectiveCollectedAmountPkr(campaign: CampaignWithTotals) {
  const stored = Number(campaign.collected_amount_pkr) || 0
  const donationsTotal = sumAmountPkrRows(campaign.donations)
  const distributionsTotal = sumAmountPkrRows(campaign.distributions)
  if (donationsTotal > 0) return Math.max(stored, donationsTotal)
  if (distributionsTotal > 0) return Math.max(stored, distributionsTotal)
  return stored
}
