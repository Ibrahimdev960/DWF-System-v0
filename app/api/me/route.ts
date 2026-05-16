import { NextResponse } from 'next/server'
import { getSessionMember, unauthorized } from '@/lib/api/session'

export async function GET() {
  const member = await getSessionMember()
  if (!member) return unauthorized()
  return NextResponse.json(member)
}
