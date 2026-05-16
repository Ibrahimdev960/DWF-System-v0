import {
  TREASURY_DONATION_CAMPAIGN_IDS,
  type DonationListRow,
} from '@/lib/data/donations.types'
import type { DonationEntryData } from '@/components/funds/DonationEntryCard'
import type { DistributionEntryData } from '@/components/funds/DistributionEntryCard'

export function isTreasuryDonation(d: DonationListRow) {
  return (
    d.receipt_number?.startsWith('DWF-CTR-2026-') ||
    TREASURY_DONATION_CAMPAIGN_IDS.includes(d.campaign_id ?? '')
  )
}

export function toDonationEntry(d: DonationListRow): DonationEntryData {
  return {
    id: d.id,
    receiptNumber: d.receipt_number ?? '',
    amountPkr: Number(d.amount_pkr),
    channel: d.channel,
    donorName: d.donor_name,
    donorPhone: d.donor_phone ?? null,
    notes: d.notes,
    donatedAt: d.donated_at,
    campaignTitle: d.campaigns?.title_en ?? 'General Fund',
    campaignTitleUr: d.campaigns?.title_ur ?? null,
    regionName: d.regions?.name_en ?? null,
  }
}

export function parseDistributionBeneficiary(notes: string | null): string {
  if (!notes) return '—'
  const match = notes.match(/رمضان-\d+:\s*(.+?)\s*—/)
  return match?.[1]?.trim() ?? notes
}

export function parseDistributionReference(notes: string | null): string {
  const match = notes?.match(/رمضان-\d+/)
  return match?.[0] ?? 'distribution'
}

export function toDistributionEntry(d: Record<string, unknown>): DistributionEntryData {
  const camp = d.campaigns as { title_en?: string; title_ur?: string } | null
  const region = d.regions as { name_en?: string; name_ur?: string } | null
  return {
    id: d.id as string,
    reference: parseDistributionReference(d.notes as string | null),
    beneficiary: parseDistributionBeneficiary(d.notes as string | null),
    amountPkr: Number(d.amount_pkr),
    regionName: region?.name_en ?? null,
    regionNameUr: region?.name_ur ?? null,
    campaignTitle: camp?.title_en ?? 'Distribution',
    campaignTitleUr: camp?.title_ur ?? null,
    distributedAt: d.distributed_at as string,
    notes: d.notes as string | null,
  }
}

export function groupDonationsByCampaign(donations: DonationListRow[]) {
  const groups = new Map<string, { title: string; titleUr: string | null; items: DonationListRow[] }>()

  for (const d of donations) {
    const id = d.campaign_id ?? 'uncategorized'
    const camp = d.campaigns
    if (!groups.has(id)) {
      groups.set(id, {
        title: camp?.title_en ?? 'Other',
        titleUr: camp?.title_ur ?? null,
        items: [],
      })
    }
    groups.get(id)!.items.push(d)
  }

  for (const g of groups.values()) {
    g.items.sort((a, b) => (a.receipt_number ?? '').localeCompare(b.receipt_number ?? ''))
  }

  const ordered: {
    id: string
    title: string
    titleUr: string | null
    items: DonationListRow[]
    subtotal: number
  }[] = []

  for (const cid of TREASURY_DONATION_CAMPAIGN_IDS) {
    const g = groups.get(cid)
    if (g) {
      ordered.push({
        id: cid,
        ...g,
        subtotal: g.items.reduce((s, d) => s + Number(d.amount_pkr), 0),
      })
      groups.delete(cid)
    }
  }

  const rest = [...groups.entries()].sort((a, b) => a[1].title.localeCompare(b[1].title))
  for (const [id, g] of rest) {
    ordered.push({
      id,
      ...g,
      subtotal: g.items.reduce((s, d) => s + Number(d.amount_pkr), 0),
    })
  }

  return ordered
}
