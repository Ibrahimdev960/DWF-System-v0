'use server'
import { createServerClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { revalidatePath } from 'next/cache'

async function generateReceiptNumber(): Promise<string> {
  const admin = createAdminClient()
  const year = new Date().getFullYear()
  const { count } = await admin
    .from('donations')
    .select('*', { count: 'exact', head: true })
  const seq = String((count ?? 0) + 1).padStart(4, '0')
  return `DWF-${year}-${seq}`
}

export async function addDonation(formData: FormData) {
  const supabase = await createServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const receiptNumber = await generateReceiptNumber()

  const { error } = await supabase.from('donations').insert({
    campaign_id: formData.get('campaign_id') as string || null,
    amount_pkr: Number(formData.get('amount_pkr')),
    channel: formData.get('channel') as any,
    donor_name: formData.get('donor_name') as string || null,
    donor_phone: formData.get('donor_phone') as string || null,
    region_id: formData.get('region_id') as string || null,
    receipt_number: receiptNumber,
    notes: formData.get('notes') as string || null,
    recorded_by: user.id,
  })

  if (error) throw new Error(error.message)

  // Update campaign collected amount
  const campaignId = formData.get('campaign_id') as string
  if (campaignId) {
    const amount = Number(formData.get('amount_pkr'))
    await supabase.rpc('increment_campaign_funds', {
      campaign_id: campaignId,
      amount: amount,
    }).throwOnError()
  }

  revalidatePath('/donations')
  revalidatePath('/campaigns')
  revalidatePath('/')
  return { receiptNumber }
}

export async function createCampaign(formData: FormData) {
  const supabase = await createServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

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
    .select('*, campaigns(title_en), regions(name_en)')
    .order('donated_at', { ascending: false })
    .limit(50)

  if (error) throw new Error(error.message)
  return data ?? []
}

export async function getCampaigns() {
  const supabase = await createServerClient()
  const { data, error } = await supabase
    .from('campaigns')
    .select('*, regions(name_en, name_ur)')
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return data ?? []
}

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

export async function getFundSummary() {
  const supabase = await createServerClient()
  const [donationsResult, campaignsResult] = await Promise.all([
    supabase.from('donations').select('amount_pkr'),
    supabase.from('campaigns').select('families_helped, status'),
  ])

  const totalCollected = (donationsResult.data ?? []).reduce((s, d) => s + d.amount_pkr, 0)
  const totalFamilies = (campaignsResult.data ?? []).reduce((s, c) => s + c.families_helped, 0)
  const activeCampaigns = (campaignsResult.data ?? []).filter(c => c.status === 'active').length

  return { totalCollected, totalFamilies, activeCampaigns }
}
