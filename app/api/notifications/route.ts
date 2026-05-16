import { NextResponse } from 'next/server'
import { getSessionMember, unauthorized, forbidden } from '@/lib/api/session'
import { fetchNotifications } from '@/lib/data/notifications'

export async function GET() {
  const member = await getSessionMember()
  if (!member) return unauthorized()
  if (!member.is_approved) return forbidden()

  const notifications = await fetchNotifications(member.id)
  return NextResponse.json(notifications, {
    headers: {
      'Cache-Control': 'private, max-age=20, stale-while-revalidate=40',
    },
  })
}
