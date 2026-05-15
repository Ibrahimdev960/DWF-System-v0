'use server'
import { createServerClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { formatPhone } from '@/lib/utils'
import { redirect } from 'next/navigation'

export async function sendOTP(phone: string) {
  const supabase = await createServerClient()
  const formattedPhone = formatPhone(phone)

  const { error } = await supabase.auth.signInWithOtp({
    phone: formattedPhone,
  })

  if (error) throw new Error(error.message)
  return { success: true, phone: formattedPhone }
}

export async function verifyOTP(phone: string, token: string) {
  const supabase = await createServerClient()
  const formattedPhone = formatPhone(phone)

  const { data, error } = await supabase.auth.verifyOtp({
    phone: formattedPhone,
    token,
    type: 'sms',
  })

  if (error) throw new Error(error.message)

  // Check if member profile exists
  const { data: member } = await supabase
    .from('members')
    .select('id, is_approved')
    .eq('id', data.user!.id)
    .single()

  if (!member) return { redirectTo: '/onboarding' }
  if (!member.is_approved) return { redirectTo: '/pending-approval' }
  return { redirectTo: '/' }
}

export async function createMemberProfile(formData: FormData) {
  const supabase = await createServerClient()
  const admin = createAdminClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const fullNameEn = formData.get('full_name_en') as string
  const fullNameUr = formData.get('full_name_ur') as string
  const regionId = formData.get('region_id') as string
  const bloodGroup = formData.get('blood_group') as string

  const { error } = await admin.from('members').insert({
    id: user.id,
    full_name_en: fullNameEn,
    full_name_ur: fullNameUr || null,
    phone: user.phone ?? '',
    region_id: regionId || null,
    blood_group: (bloodGroup as any) || null,
    role: 'committee_member',
    is_approved: false,
  })

  if (error) throw new Error(error.message)

  // Notify ameer about new signup (fire and forget)
  notifyAmeerNewMember(admin, fullNameEn).catch(console.error)

  redirect('/pending-approval')
}

async function notifyAmeerNewMember(admin: ReturnType<typeof createAdminClient>, memberName: string) {
  const { data: ameer } = await admin
    .from('members')
    .select('id')
    .eq('role', 'ameer')
    .single()

  if (ameer) {
    await admin.from('notifications').insert({
      recipient_id: ameer.id,
      title: 'New Member Signup',
      body: `${memberName} has registered and is awaiting approval.`,
      type: 'announcement',
      link: '/admin/users',
    })
  }
}

export async function signOut() {
  const supabase = await createServerClient()
  await supabase.auth.signOut()
  redirect('/login')
}

export interface CurrentMember {
  id: string
  full_name_en: string | null
  full_name_ur: string | null
  phone: string
  role: import('@/lib/supabase/types').Role
  region_id: string | null
  blood_group: string | null
  is_approved: boolean
  avatar_url: string | null
  created_at: string
  updated_at: string
  regions: { name_en: string; name_ur: string } | null
}

export async function getCurrentMember(): Promise<CurrentMember | null> {
  const supabase = await createServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: member } = await supabase
    .from('members')
    .select('*, regions(name_en, name_ur)')
    .eq('id', user.id)
    .single()

  return member as CurrentMember | null
}
