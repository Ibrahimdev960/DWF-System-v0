'use server'
import { cache } from 'react'
import { createServerClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getAuthUser } from '@/lib/supabase/cached-auth'
import { formatPhone } from '@/lib/utils'
import { normalizeUsername, usernameToAuthEmail } from '@/lib/auth/username'
import { redirect } from 'next/navigation'
import type { User } from '@supabase/supabase-js'

async function authRedirectForUser(supabase: Awaited<ReturnType<typeof createServerClient>>, user: User) {
  const { data: member } = await supabase
    .from('members')
    .select('id, is_approved')
    .eq('id', user.id)
    .single()

  if (!member) return { redirectTo: '/onboarding' as const }
  if (!member.is_approved) return { redirectTo: '/pending-approval' as const }
  return { redirectTo: '/' as const }
}

export async function signInWithCredentials(username: string, password: string) {
  const supabase = await createServerClient()
  const authEmail = usernameToAuthEmail(username)

  const { data, error } = await supabase.auth.signInWithPassword({
    email: authEmail,
    password,
  })

  if (error) throw new Error(error.message)
  if (!data.user) throw new Error('Sign in failed')

  return authRedirectForUser(supabase, data.user)
}

export async function signUpWithCredentials(username: string, password: string) {
  const supabase = await createServerClient()
  const admin = createAdminClient()
  const normalized = normalizeUsername(username)
  const authEmail = usernameToAuthEmail(normalized)

  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email: authEmail,
    password,
    email_confirm: true,
    user_metadata: { username: normalized },
  })

  if (createError) throw new Error(createError.message)
  if (!created.user) throw new Error('Could not create account')

  const { data: sessionData, error: signInError } = await supabase.auth.signInWithPassword({
    email: authEmail,
    password,
  })

  if (signInError) throw new Error(signInError.message)
  if (!sessionData.user) throw new Error('Account created but sign in failed')

  return authRedirectForUser(supabase, sessionData.user)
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

  const phoneRaw = (formData.get('phone') as string)?.trim() ?? ''
  if (!phoneRaw || phoneRaw.replace(/\D/g, '').length < 10) {
    throw new Error('Please enter a valid contact phone number')
  }
  const phone = formatPhone(phoneRaw)

  const { error } = await admin.from('members').insert({
    id: user.id,
    full_name_en: fullNameEn,
    full_name_ur: fullNameUr || null,
    phone,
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

export async function requestPasswordReset(username: string) {
  const supabase = await createServerClient()
  const authEmail = usernameToAuthEmail(username)
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'

  const { error } = await supabase.auth.resetPasswordForEmail(authEmail, {
    redirectTo: `${siteUrl}/reset-password`,
  })

  if (error) throw new Error(error.message)
}

export async function updatePassword(newPassword: string) {
  if (newPassword.length < 6) throw new Error('Password must be at least 6 characters')

  const supabase = await createServerClient()
  const { error } = await supabase.auth.updateUser({ password: newPassword })

  if (error) throw new Error(error.message)
}

export async function changePassword(
  username: string,
  currentPassword: string,
  newPassword: string
) {
  if (newPassword.length < 6) throw new Error('New password must be at least 6 characters')

  const supabase = await createServerClient()
  const authEmail = usernameToAuthEmail(username)

  const { error: signInError } = await supabase.auth.signInWithPassword({
    email: authEmail,
    password: currentPassword,
  })
  if (signInError) throw new Error('Current password is incorrect')

  const { error } = await supabase.auth.updateUser({ password: newPassword })
  if (error) throw new Error(error.message)
}

/** Ameer-only: set a member's password when email reset is unavailable (dwf.local accounts). */
export async function adminResetMemberPassword(memberId: string, newPassword: string) {
  const member = await getCurrentMember()
  if (!member || member.role !== 'ameer') throw new Error('Unauthorized')
  if (newPassword.length < 6) throw new Error('Password must be at least 6 characters')

  const admin = createAdminClient()
  const { error } = await admin.auth.admin.updateUserById(memberId, { password: newPassword })
  if (error) throw new Error(error.message)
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

export const getCurrentMember = cache(async (): Promise<CurrentMember | null> => {
  const user = await getAuthUser()
  if (!user) return null

  const supabase = await createServerClient()
  const { data: member } = await supabase
    .from('members')
    .select('*, regions(name_en, name_ur)')
    .eq('id', user.id)
    .single()

  return member as CurrentMember | null
})
