'use server'

import { cache } from 'react'
import { createServerClient } from '@/lib/supabase/server'
import { getAuthUser } from '@/lib/supabase/cached-auth'
import { getCurrentMember } from '@/modules/auth/actions'
import { getRegionScope, assertRegionAccess } from '@/lib/auth/region-scope'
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
  const user = await getAuthUser()
  if (!user) throw new Error('Not authenticated')

  const member = await getCurrentMember()
  if (!member) throw new Error('Not authenticated')

  const scope = getRegionScope(member)
  const regionId = scope.regionId ?? ((formData.get('region_id') as string) || null)
  if (!regionId) throw new Error('Region is required')

  const supabase = await createServerClient()
  const caseCode = await generateCaseCode()

  const { error } = await supabase.from('cases').insert({
    case_code: caseCode,
    category: formData.get('category') as
      | 'widow'
      | 'orphan'
      | 'sick'
      | 'laborer'
      | 'religious_worker'
      | 'other',
    region_id: regionId,
    description: (formData.get('description') as string) || null,
    assigned_to: (formData.get('assigned_to') as string) || null,
    status: 'active',
    created_by: user.id,
  })

  if (error) throw new Error(error.message)
  revalidatePath('/cases')
  return { caseCode }
}

export async function logDistribution(formData: FormData) {
  const user = await getAuthUser()
  if (!user) throw new Error('Not authenticated')

  const member = await getCurrentMember()
  if (!member) throw new Error('Not authenticated')

  const scope = getRegionScope(member)
  const caseId = formData.get('case_id') as string
  const supabase = await createServerClient()

  const { data: caseRow, error: caseError } = await supabase
    .from('cases')
    .select('id, region_id')
    .eq('id', caseId)
    .single()

  if (caseError || !caseRow) throw new Error('Case not found')

  if (!assertRegionAccess(scope, caseRow.region_id)) {
    throw new Error('You can only log distributions for cases in your region')
  }

  const regionId = scope.regionId ?? caseRow.region_id ?? ((formData.get('region_id') as string) || null)

  const { error } = await supabase.from('distributions').insert({
    case_id: caseId,
    campaign_id: (formData.get('campaign_id') as string) || null,
    amount_pkr: Number(formData.get('amount_pkr')),
    distributed_at: formData.get('distributed_at') as string,
    region_id: regionId,
    notes: (formData.get('notes') as string) || null,
    logged_by: user.id,
  })

  if (error) throw new Error(error.message)

  const newStatus = formData.get('case_status') as string
  if (newStatus === 'completed') {
    await supabase.from('cases').update({ status: 'completed' }).eq('id', caseId)
  }

  const campaignId = formData.get('campaign_id') as string
  if (campaignId) {
    const { data: campaign } = await supabase
      .from('campaigns')
      .select('families_helped')
      .eq('id', campaignId)
      .single()
    if (campaign) {
      await supabase
        .from('campaigns')
        .update({ families_helped: campaign.families_helped + 1 })
        .eq('id', campaignId)
    }
  }

  revalidatePath('/cases')
  revalidatePath('/distributions')
  revalidatePath('/')
}

export const getCases = cache(async () => {
  const member = await getCurrentMember()
  if (!member) return []

  const scope = getRegionScope(member)
  const supabase = await createServerClient()

  let query = supabase
    .from('cases')
    .select(
      'id, case_code, category, region_id, description, assigned_to, status, created_at, updated_at, regions(name_en), members!cases_assigned_to_fkey(full_name_en)'
    )
    .order('created_at', { ascending: false })

  if (scope.regionId) {
    query = query.eq('region_id', scope.regionId)
  }

  const { data, error } = await query
  if (error) throw new Error(error.message)
  return data ?? []
})

export async function getCaseById(id: string) {
  const member = await getCurrentMember()
  if (!member) return null

  const scope = getRegionScope(member)
  const supabase = await createServerClient()

  const { data, error } = await supabase
    .from('cases')
    .select('*, regions(name_en), members!cases_assigned_to_fkey(full_name_en), distributions(*)')
    .eq('id', id)
    .single()

  if (error || !data) return null
  if (!assertRegionAccess(scope, data.region_id)) return null

  if (scope.regionId) {
    const distributions = (data.distributions ?? []) as { region_id: string | null }[]
    data.distributions = distributions.filter(
      d => d.region_id === scope.regionId || d.region_id === null
    )
  }

  return data
}

function canAssignCase(
  member: NonNullable<Awaited<ReturnType<typeof getCurrentMember>>>,
  caseRegionId: string | null
): boolean {
  if (member.role === 'ameer') return true
  if (member.role === 'regional_naib') {
    return assertRegionAccess(getRegionScope(member), caseRegionId)
  }
  return false
}

function canUpdateCaseStatus(
  member: NonNullable<Awaited<ReturnType<typeof getCurrentMember>>>,
  caseRegionId: string | null,
  isAssignee: boolean
): boolean {
  if (canAssignCase(member, caseRegionId)) return true
  if (member.role === 'field_coordinator' && isAssignee) return true
  return false
}

export async function assignCase(caseId: string, assignedTo: string | null) {
  const member = await getCurrentMember()
  if (!member) throw new Error('Not authenticated')

  const existing = await getCaseById(caseId)
  if (!existing) throw new Error('Case not found or access denied')
  if (!canAssignCase(member, existing.region_id)) throw new Error('Unauthorized')

  const supabase = await createServerClient()
  const { error } = await supabase
    .from('cases')
    .update({ assigned_to: assignedTo || null })
    .eq('id', caseId)

  if (error) throw new Error(error.message)

  if (assignedTo) {
    await supabase.from('notifications').insert({
      recipient_id: assignedTo,
      title: 'Case Assigned',
      body: `You have been assigned case ${existing.case_code}`,
      type: 'task',
      link: `/cases/${caseId}`,
    })
  }

  revalidatePath('/cases')
  revalidatePath(`/cases/${caseId}`)
}

export async function updateCaseStatus(caseId: string, status: 'active' | 'completed' | 'closed') {
  const member = await getCurrentMember()
  if (!member) throw new Error('Not authenticated')

  const existing = await getCaseById(caseId)
  if (!existing) throw new Error('Case not found or access denied')

  const isAssignee = existing.assigned_to === member.id
  if (!canUpdateCaseStatus(member, existing.region_id, isAssignee)) {
    throw new Error('Unauthorized')
  }

  const supabase = await createServerClient()
  const { error } = await supabase.from('cases').update({ status }).eq('id', caseId)

  if (error) throw new Error(error.message)
  revalidatePath('/cases')
  revalidatePath(`/cases/${caseId}`)
}
