import { createServerClient } from '@/lib/supabase/server'
import { getRegionScope } from '@/lib/auth/region-scope'
import type { CurrentMember } from '@/modules/auth/actions'
import { toPaginatedResult, type PaginatedResult } from '@/lib/api/pagination'

const CASE_LIST_SELECT =
  'id, case_code, category, region_id, description, assigned_to, status, created_at, updated_at, regions(name_en), members!cases_assigned_to_fkey(full_name_en)'

export type CaseListRow = {
  id: string
  case_code: string
  category: string
  region_id: string | null
  description: string | null
  assigned_to: string | null
  status: string
  created_at: string
  updated_at: string
  regions?: { name_en: string } | null
  members?: { full_name_en: string } | null
}

export async function fetchCases(member: CurrentMember) {
  const page = await fetchCasesPage(member, 1000, 0)
  return page.items
}

export async function fetchCasesPage(
  member: CurrentMember,
  limit: number,
  offset: number
): Promise<PaginatedResult<CaseListRow>> {
  const scope = getRegionScope(member)
  const supabase = await createServerClient()

  let query = supabase
    .from('cases')
    .select(CASE_LIST_SELECT, { count: 'exact' })
    .order('created_at', { ascending: false })

  if (scope.regionId) {
    query = query.eq('region_id', scope.regionId)
  }

  const { data, error, count } = await query.range(offset, offset + limit - 1)
  if (error) throw new Error(error.message)
  return toPaginatedResult((data ?? []) as unknown as CaseListRow[], count ?? 0, limit, offset)
}
