'use server'
import { createServerClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

async function generateCaseCode(): Promise<string> {
  const supabase = await createServerClient()
  const { count } = await supabase
    .from('cases')
    .select('*', { count: 'exact', head: true })
  const year = new Date().getFullYear()
  const seq = String((count ?? 0) + 1).padStart(4, '0')
  return `DWF-CASE-${year}-${seq}`
}

export async function addCase(formData: FormData) {
  const supabase = await createServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const caseCode = await generateCaseCode()

  const { error } = await supabase.from('cases').insert({
    case_code: caseCode,
    category: formData.get('category') as any,
    region_id: formData.get('region_id') as string || null,
    description: formData.get('description') as string || null,
    assigned_to: formData.get('assigned_to') as string || null,
    status: 'active',
    created_by: user.id,
  })

  if (error) throw new Error(error.message)
  revalidatePath('/cases')
  return { caseCode }
}

export async function logDistribution(formData: FormData) {
  const supabase = await createServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const { error } = await supabase.from('distributions').insert({
    case_id: formData.get('case_id') as string,
    campaign_id: formData.get('campaign_id') as string || null,
    amount_pkr: Number(formData.get('amount_pkr')),
    distributed_at: formData.get('distributed_at') as string,
    region_id: formData.get('region_id') as string || null,
    notes: formData.get('notes') as string || null,
    logged_by: user.id,
  })

  if (error) throw new Error(error.message)

  // Update case status if completed
  const newStatus = formData.get('case_status') as string
  if (newStatus === 'completed') {
    await supabase.from('cases').update({ status: 'completed' })
      .eq('id', formData.get('case_id') as string)
  }

  // Update campaign families_helped counter
  const campaignId = formData.get('campaign_id') as string
  if (campaignId) {
    const { data: campaign } = await supabase
      .from('campaigns')
      .select('families_helped')
      .eq('id', campaignId)
      .single()
    if (campaign) {
      await supabase.from('campaigns')
        .update({ families_helped: campaign.families_helped + 1 })
        .eq('id', campaignId)
    }
  }

  revalidatePath('/cases')
  revalidatePath('/distributions')
  revalidatePath('/')
}

export async function getCases() {
  const supabase = await createServerClient()
  const { data, error } = await supabase
    .from('cases')
    .select('*, regions(name_en), members!cases_assigned_to_fkey(full_name_en)')
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return data ?? []
}

export async function getCaseById(id: string) {
  const supabase = await createServerClient()
  const { data, error } = await supabase
    .from('cases')
    .select('*, regions(name_en), members!cases_assigned_to_fkey(full_name_en), distributions(*)')
    .eq('id', id)
    .single()

  if (error) throw new Error(error.message)
  return data
}

export async function updateCaseStatus(caseId: string, status: 'active' | 'completed' | 'closed') {
  const supabase = await createServerClient()
  const { error } = await supabase
    .from('cases')
    .update({ status })
    .eq('id', caseId)

  if (error) throw new Error(error.message)
  revalidatePath('/cases')
}
