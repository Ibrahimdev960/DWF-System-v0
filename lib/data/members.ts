import { createServerClient } from '@/lib/supabase/server'
import { toPaginatedResult, type PaginatedResult } from '@/lib/api/pagination'

export type MemberListRow = {
  id: string
  full_name_en: string | null
  full_name_ur: string | null
  phone: string
  role: string
  blood_group: string | null
  regions?: { name_en: string; name_ur: string } | null
}

export async function fetchApprovedMembers() {
  const page = await fetchApprovedMembersPage(500, 0)
  return page.items
}

export async function fetchApprovedMembersPage(
  limit: number,
  offset: number
): Promise<PaginatedResult<MemberListRow>> {
  const supabase = await createServerClient()
  const { data, error, count } = await supabase
    .from('members')
    .select('*, regions(name_en, name_ur)', { count: 'exact' })
    .eq('is_approved', true)
    .order('full_name_en')
    .range(offset, offset + limit - 1)

  if (error) throw new Error(error.message)
  return toPaginatedResult((data ?? []) as unknown as MemberListRow[], count ?? 0, limit, offset)
}
