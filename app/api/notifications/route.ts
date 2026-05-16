import { NextRequest, NextResponse } from 'next/server'
import { getSessionMember, unauthorized, forbidden } from '@/lib/api/session'
import { fetchNotificationsPage } from '@/lib/data/notifications'
import { parsePaginationParams } from '@/lib/api/pagination'

export async function GET(request: NextRequest) {
  const member = await getSessionMember()
  if (!member) return unauthorized()
  if (!member.is_approved) return forbidden()

  const { limit, offset } = parsePaginationParams(request.nextUrl.searchParams)
  const result = await fetchNotificationsPage(member.id, limit, offset)

  return NextResponse.json(result, {
    headers: {
      'Cache-Control': 'private, max-age=20, stale-while-revalidate=40',
    },
  })
}
