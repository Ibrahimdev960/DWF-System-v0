'use server'
import { cache } from 'react'
import { createServerClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getAuthUser } from '@/lib/supabase/cached-auth'
import { revalidatePath } from 'next/cache'
import { fetchCampaigns } from '@/lib/data/campaigns'
import type { ReceiptData } from '@/lib/utils/receipt'
import { getCurrentMember } from '@/modules/auth/actions'
import { hasPermission } from '@/lib/auth/roles'

export type AddDonationResult = {
  receipt: ReceiptData
}

async function generateReceiptNumber(): Promise<string> {
  const admin = createAdminClient()
  const year = new Date().getFullYear()
  const { count } = await admin
    .from('donations')
    .select('*', { count: 'exact', head: true })
  const seq = String((count ?? 0) + 1).padStart(4, '0')
  return `DWF-${year}-${seq}`
}

export async function addDonation(formData: FormData): Promise<AddDonationResult> {
  const user = await getAuthUser()
  if (!user) throw new Error('Not authenticated')
  const supabase = await createServerClient()

  const receiptNumber = await generateReceiptNumber()
  const campaignId = (formData.get('campaign_id') as string) || null
  const regionId = (formData.get('region_id') as string) || null
  const amountPkr = Number(formData.get('amount_pkr'))
  const channel = formData.get('channel') as string
  const donorName = (formData.get('donor_name') as string) || null

  const { data: inserted, error } = await supabase
    .from('donations')
    .insert({
      campaign_id: campaignId,
      amount_pkr: amountPkr,
      channel: channel as 'easypaisa' | 'bank_transfer' | 'cash' | 'jazzcash',
      donor_name: donorName,
      donor_phone: (formData.get('donor_phone') as string) || null,
      region_id: regionId,
      receipt_number: receiptNumber,
      notes: (formData.get('notes') as string) || null,
      recorded_by: user.id,
    })
    .select('donated_at')
    .single()

  if (error) throw new Error(error.message)

  // campaigns.collected_amount_pkr is updated by DB trigger donations_apply_to_campaign
  // (see supabase/migrations/006_increment_campaign_funds.sql)

  const [campaignRes, regionRes] = await Promise.all([
    campaignId
      ? supabase.from('campaigns').select('title_en, title_ur').eq('id', campaignId).single()
      : Promise.resolve({ data: null }),
    regionId
      ? supabase.from('regions').select('name_en').eq('id', regionId).single()
      : Promise.resolve({ data: null }),
  ])

  revalidatePath('/donations')
  revalidatePath('/campaigns')
  if (campaignId) {
    revalidatePath(`/campaigns/${campaignId}`)
  }
  revalidatePath('/')

  const receipt: ReceiptData = {
    receiptNumber,
    donorName,
    amountPkr,
    channel,
    campaignTitle: campaignRes.data?.title_en ?? 'General Fund',
    campaignTitleUr: campaignRes.data?.title_ur ?? null,
    region: regionRes.data?.name_en ?? 'All Regions',
    donatedAt: inserted.donated_at ?? new Date().toISOString(),
  }

  return { receipt }
}

export async function updateCampaignStatus(
  campaignId: string,
  status: 'active' | 'completed' | 'cancelled'
) {
  const member = await getCurrentMember()
  if (!member || !hasPermission(member.role, 'campaigns:write')) {
    throw new Error('Unauthorized')
  }

  const supabase = await createServerClient()
  const updates: Record<string, unknown> = { status }
  if (status === 'completed' || status === 'cancelled') {
    updates.end_date = new Date().toISOString().split('T')[0]
  }

  const { error } = await supabase.from('campaigns').update(updates).eq('id', campaignId)
  if (error) throw new Error(error.message)

  revalidatePath('/campaigns')
  revalidatePath(`/campaigns/${campaignId}`)
  revalidatePath('/')
}

export async function createCampaign(formData: FormData) {
  const user = await getAuthUser()
  if (!user) throw new Error('Not authenticated')
  const supabase = await createServerClient()

  const { error } = await supabase.from('campaigns').insert({
    title_en: formData.get('title_en') as string,
    title_ur: formData.get('title_ur') as string,
    description_ur: formData.get('description_ur') as string || null,
    target_families: Number(formData.get('target_families')),
    target_amount_pkr: Number(formData.get('target_amount_pkr')),
    start_date: formData.get('start_date') as string,
    end_date: formData.get('end_date') as string || null,
    region_id: formData.get('region_id') as string || null,
    created_by: user.id,
    status: 'active',
    collected_amount_pkr: 0,
    families_helped: 0,
  })

  if (error) throw new Error(error.message)
  revalidatePath('/campaigns')
}

export async function getDonations() {
  const supabase = await createServerClient()
  const { data, error } = await supabase
    .from('donations')
    .select('*, campaigns(title_en, title_ur), regions(name_en)')
    .order('donated_at', { ascending: false })

  if (error) throw new Error(error.message)
  return data ?? []
}

/** Ramadan / central-treasury report distributions (expenditure, not donations) */
export async function getCentralTreasuryDistributions() {
  const supabase = await createServerClient()
  const { data, error } = await supabase
    .from('distributions')
    .select('*, campaigns(title_en, title_ur), regions(name_en, name_ur)')
    .like('notes', '%[مرکزی خزانہ رپورٹ]%')
    .order('distributed_at', { ascending: true })

  if (error) throw new Error(error.message)
  const rows = data ?? []
  return rows.sort((a, b) => {
    const na = Number(a.notes?.match(/رمضان-(\d+)/)?.[1] ?? 99)
    const nb = Number(b.notes?.match(/رمضان-(\d+)/)?.[1] ?? 99)
    return na - nb
  })
}

export const getCampaigns = cache(fetchCampaigns)

export async function getCampaignById(id: string) {
  const supabase = await createServerClient()
  const { data, error } = await supabase
    .from('campaigns')
    .select('*, regions(name_en, name_ur)')
    .eq('id', id)
    .single()

  if (error) throw new Error(error.message)
  return data
}

export const getFundSummary = cache(async () => {
  const supabase = await createServerClient()
  const [donationsResult, familiesResult, activeCountResult] = await Promise.all([
    supabase.from('donations').select('amount_pkr.sum()'),
    supabase.from('campaigns').select('families_helped.sum()'),
    supabase.from('campaigns').select('*', { count: 'exact', head: true }).eq('status', 'active'),
  ])

  const donationSum = (donationsResult.data?.[0] as { sum: number | null } | undefined)?.sum ?? 0
  const familiesSum = (familiesResult.data?.[0] as { sum: number | null } | undefined)?.sum ?? 0

  return {
    totalCollected: Number(donationSum),
    totalFamilies: Number(familiesSum),
    activeCampaigns: activeCountResult.count ?? 0,
  }
})
