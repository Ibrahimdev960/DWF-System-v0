import { NextResponse } from 'next/server'
import { getSessionMember, unauthorized, forbidden } from '@/lib/api/session'
import { fetchDashboardData } from '@/lib/data/dashboard'

export async function GET() {
  const member = await getSessionMember()
  if (!member) return unauthorized()
  if (!member.is_approved) return forbidden()

  const data = await fetchDashboardData(member)
  return NextResponse.json(data, {
    headers: {
      'Cache-Control': 'private, max-age=30, stale-while-revalidate=60',
    },
  })
}
