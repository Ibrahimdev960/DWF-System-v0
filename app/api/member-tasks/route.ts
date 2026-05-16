import { NextRequest, NextResponse } from 'next/server'
import { getSessionMember, unauthorized, forbidden } from '@/lib/api/session'
import { fetchMemberTasks } from '@/lib/data/member-tasks'

export async function GET(request: NextRequest) {
  const member = await getSessionMember()
  if (!member) return unauthorized()
  if (!member.is_approved) return forbidden()

  const mineOnly = request.nextUrl.searchParams.get('mine') === '1'
  const tasks = await fetchMemberTasks({
    assignedToMe: mineOnly,
    userId: member.id,
  })

  return NextResponse.json(tasks, {
    headers: {
      'Cache-Control': 'private, max-age=20, stale-while-revalidate=40',
    },
  })
}
