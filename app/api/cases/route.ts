import { NextRequest, NextResponse } from 'next/server'
import { fetchCasesPage } from '@/lib/data/cases'
import { getSessionMember, unauthorized, forbidden } from '@/lib/api/session'
import { hasPermission } from '@/lib/auth/roles'
import { parsePaginationParams } from '@/lib/api/pagination'

export async function GET(request: NextRequest) {
  const member = await getSessionMember()
  if (!member) return unauthorized()
  if (!hasPermission(member.role, 'cases:read')) return forbidden()

  const { limit, offset } = parsePaginationParams(request.nextUrl.searchParams)
  const result = await fetchCasesPage(member, limit, offset)
  return NextResponse.json(result)
}
