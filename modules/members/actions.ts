'use server'
import { createServerClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { revalidatePath } from 'next/cache'
import type { Role } from '@/lib/supabase/types'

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
  const supabase = await createServerClient()
  const { data, error } = await supabase
    .from('members')
    .select('*, regions(name_en)')
    .eq('is_approved', false)
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return data ?? []
}

export async function approveMember(memberId: string) {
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
  const admin = createAdminClient()
  const { error } = await admin
    .from('members')
    .update({ role })
    .eq('id', memberId)

  if (error) throw new Error(error.message)
  revalidatePath('/admin/users')
  revalidatePath('/members')
}

export async function getTasks(assignedToMe?: boolean) {
  const supabase = await createServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  let query = supabase
    .from('tasks')
    .select('*, members!tasks_assigned_to_fkey(full_name_en), campaigns(title_en)')
    .order('due_date', { ascending: true })

  if (assignedToMe) {
    query = query.eq('assigned_to', user.id)
  }

  const { data, error } = await query
  if (error) throw new Error(error.message)
  return data ?? []
}

export async function createTask(formData: FormData) {
  const supabase = await createServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const { error } = await supabase.from('tasks').insert({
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
    .from('tasks')
    .update({ status })
    .eq('id', taskId)

  if (error) throw new Error(error.message)
  revalidatePath('/members/tasks')
}

export async function getNotifications() {
  const supabase = await createServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []

  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('recipient_id', user.id)
    .order('created_at', { ascending: false })
    .limit(20)

  if (error) return []
  return data ?? []
}

export async function markNotificationsRead() {
  const supabase = await createServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('recipient_id', user.id)
    .eq('is_read', false)

  revalidatePath('/')
}
