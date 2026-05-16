import { createServerClient } from '@/lib/supabase/server'
import { toPaginatedResult, type PaginatedResult } from '@/lib/api/pagination'

export type MemberTaskRow = {
  id: string
  title: string
  description: string | null
  status: string
  due_date: string | null
  assigned_to: string
  assigned_by: string
  campaign_id: string | null
  created_at: string
  updated_at: string
  members?: { full_name_en: string | null } | null
  campaigns?: { title_en: string } | null
}

const TASK_SELECT =
  'id, title, description, status, due_date, assigned_to, assigned_by, campaign_id, created_at, updated_at, members!member_tasks_assigned_to_fkey(full_name_en), campaigns(title_en)'

export async function fetchMemberTasks(options: { assignedToMe: boolean; userId: string }) {
  const supabase = await createServerClient()
  let query = supabase
    .from('member_tasks')
    .select(TASK_SELECT)
    .order('due_date', { ascending: true, nullsFirst: false })

  if (options.assignedToMe) {
    query = query.eq('assigned_to', options.userId)
  }

  const { data, error } = await query
  if (error) throw new Error(error.message)
  return data ?? []
}

export async function fetchMemberTasksPage(
  options: { assignedToMe: boolean; userId: string },
  limit: number,
  offset: number
): Promise<PaginatedResult<MemberTaskRow>> {
  const supabase = await createServerClient()
  let query = supabase
    .from('member_tasks')
    .select(TASK_SELECT, { count: 'exact' })
    .order('due_date', { ascending: true, nullsFirst: false })

  if (options.assignedToMe) {
    query = query.eq('assigned_to', options.userId)
  }

  const { data, error, count } = await query.range(offset, offset + limit - 1)
  if (error) throw new Error(error.message)
  return toPaginatedResult((data ?? []) as unknown as MemberTaskRow[], count ?? 0, limit, offset)
}
