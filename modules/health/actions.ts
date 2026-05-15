'use server'
import { createServerClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { BloodGroup } from '@/lib/supabase/types'

export async function getBloodDonors(bloodGroup?: BloodGroup, regionId?: string) {
  const supabase = await createServerClient()
  let query = supabase
    .from('blood_donors')
    .select('*, regions(name_en, name_ur)')
    .order('last_donated', { ascending: true, nullsFirst: false })

  if (bloodGroup) query = query.eq('blood_group', bloodGroup)
  if (regionId) query = query.eq('region_id', regionId)

  const { data, error } = await query
  if (error) throw new Error(error.message)
  return data ?? []
}

export async function registerBloodDonor(formData: FormData) {
  const supabase = await createServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const { error } = await supabase.from('blood_donors').insert({
    member_id: user.id,
    full_name: formData.get('full_name') as string,
    blood_group: formData.get('blood_group') as BloodGroup,
    phone: formData.get('phone') as string,
    region_id: formData.get('region_id') as string || null,
    is_available: formData.get('is_available') === 'true',
    last_donated: formData.get('last_donated') as string || null,
  })

  if (error) throw new Error(error.message)
  revalidatePath('/blood-donors')
}

export async function toggleDonorAvailability(donorId: string, available: boolean) {
  const supabase = await createServerClient()
  const { error } = await supabase
    .from('blood_donors')
    .update({ is_available: available })
    .eq('id', donorId)

  if (error) throw new Error(error.message)
  revalidatePath('/blood-donors')
}
