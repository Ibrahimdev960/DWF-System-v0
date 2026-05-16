export const TREASURY_DONATION_CAMPAIGN_IDS = [
  'b1000001-0001-4001-8001-000000000001',
  'b1000001-0001-4001-8001-000000000002',
  'b1000001-0001-4001-8001-000000000003',
]

export type DonationListRow = {
  id: string
  receipt_number: string | null
  amount_pkr: number
  channel: string
  donor_name: string
  donor_phone: string | null
  notes: string | null
  donated_at: string
  campaign_id: string | null
  campaigns?: { title_en?: string; title_ur?: string } | null
  regions?: { name_en?: string } | null
}
