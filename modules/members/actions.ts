'use server'
import { cache } from 'react'
import { createServerClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getAuthUser } from '@/lib/supabase/cached-auth'
import { revalidatePath } from 'next/cache'
import type { Role } from '@/lib/supabase/types'
import { fetchMemberTasks } from '@/lib/data/member-tasks'
import { fetchNotifications } from '@/lib/data/notifications'
import { getCurrentMember } from '@/modules/auth/actions'

export async function getMembers() {
  const supabase = await createServerClient()
  const { data, error } = await supabase
    .from('members')
    .select('*, regions(name_en, name_ur)')
    .eq('is_approved', true)
    .order('full_name_en')

  if (error) throw new Error(error.message)
  return data ?? []
}

export async function getPendingMembers() {
  await requireAmeer()
  // RLS only exposes approved members to normal clients; ameer needs pending rows too
  const admin = createAdminClient()
  const { data, error } = await admin
    .from('members')
    .select('*, regions(name_en)')
    .eq('is_approved', false)
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return data ?? []
}

async function requireAmeer() {
  const member = await getCurrentMember()
  if (!member || member.role !== 'ameer') throw new Error('Unauthorized')
  return member
}

export async function rejectMember(memberId: string) {
  await requireAmeer()
  const admin = createAdminClient()

  const { error: memberError } = await admin.from('members').delete().eq('id', memberId)
  if (memberError) throw new Error(memberError.message)

  const { error: authError } = await admin.auth.admin.deleteUser(memberId)
  if (authError) throw new Error(authError.message)

  revalidatePath('/admin/users')
}

export async function getAssignableMembers() {
  const supabase = await createServerClient()
  const { data, error } = await supabase
    .from('members')
    .select('id, full_name_en, role, region_id, regions(name_en)')
    .eq('is_approved', true)
    .in('role', ['field_coordinator', 'regional_naib', 'committee_member', 'ameer'])
    .order('full_name_en')

  if (error) throw new Error(error.message)
  return data ?? []
}

export async function approveMember(memberId: string) {
  await requireAmeer()
  const admin = createAdminClient()
  const { error } = await admin
    .from('members')
    .update({ is_approved: true })
    .eq('id', memberId)

  if (error) throw new Error(error.message)

  // Notify the member
  await admin.from('notifications').insert({
    recipient_id: memberId,
    title: 'Account Approved!',
    body: 'Your DWF account has been approved. Welcome to the team!',
    type: 'announcement',
    link: '/',
  })

  revalidatePath('/admin/users')
  revalidatePath('/members')
}

export async function updateMemberRole(memberId: string, role: Role) {
  await requireAmeer()
  const admin = createAdminClient()
  const { error } = await admin
    .from('members')
    .update({ role })
    .eq('id', memberId)

  if (error) throw new Error(error.message)
  revalidatePath('/admin/users')
  revalidatePath('/members')
}

export const getTasks = cache(async (assignedToMe?: boolean) => {
  const user = await getAuthUser()
  if (!user) throw new Error('Not authenticated')
  return fetchMemberTasks({ assignedToMe: !!assignedToMe, userId: user.id })
})

export async function createTask(formData: FormData) {
  const user = await getAuthUser()
  if (!user) throw new Error('Not authenticated')
  const supabase = await createServerClient()

  const { error } = await supabase.from('member_tasks').insert({
    title: formData.get('title') as string,
    description: formData.get('description') as string || null,
    assigned_to: formData.get('assigned_to') as string || null,
    campaign_id: formData.get('campaign_id') as string || null,
    due_date: formData.get('due_date') as string || null,
    assigned_by: user.id,
    status: 'pending',
  })

  if (error) throw new Error(error.message)

  // Notify assigned member
  const assignedTo = formData.get('assigned_to') as string
  if (assignedTo) {
    await supabase.from('notifications').insert({
      recipient_id: assignedTo,
      title: 'New Task Assigned',
      body: formData.get('title') as string,
      type: 'task',
      link: '/members/tasks',
    })
  }

  revalidatePath('/members/tasks')
}

export async function updateTaskStatus(taskId: string, status: 'pending' | 'in_progress' | 'completed' | 'overdue') {
  const supabase = await createServerClient()
  const { error } = await supabase
    .from('member_tasks')
    .update({ status })
    .eq('id', taskId)

  if (error) throw new Error(error.message)
  revalidatePath('/members/tasks')
}

export const getNotifications = cache(async () => {
  const user = await getAuthUser()
  if (!user) return []
  return fetchNotifications(user.id)
})

export async function markNotificationRead(notificationId: string) {
  const user = await getAuthUser()
  if (!user) throw new Error('Not authenticated')

  const supabase = await createServerClient()
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('id', notificationId)
    .eq('recipient_id', user.id)

  if (error) throw new Error(error.message)

  revalidatePath('/')
  revalidatePath('/notifications')
}

export async function markNotificationsRead() {
  const user = await getAuthUser()
  if (!user) throw new Error('Not authenticated')

  const supabase = await createServerClient()
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('recipient_id', user.id)
    .eq('is_read', false)

  if (error) throw new Error(error.message)

  revalidatePath('/')
  revalidatePath('/notifications')
}
