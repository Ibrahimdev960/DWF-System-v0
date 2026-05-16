import { NextRequest, NextResponse } from 'next/server'
import { getSessionMember, unauthorized, forbidden } from '@/lib/api/session'
import { fetchMemberTasksPage } from '@/lib/data/member-tasks'
import { parsePaginationParams } from '@/lib/api/pagination'

export async function GET(request: NextRequest) {
  const member = await getSessionMember()
  if (!member) return unauthorized()
  if (!member.is_approved) return forbidden()

  const mineOnly = request.nextUrl.searchParams.get('mine') === '1'
  const { limit, offset } = parsePaginationParams(request.nextUrl.searchParams)
  const result = await fetchMemberTasksPage(
    { assignedToMe: mineOnly, userId: member.id },
    limit,
    offset
  )

  return NextResponse.json(result, {
    headers: {
      'Cache-Control': 'private, max-age=20, stale-while-revalidate=40',
    },
  })
}
