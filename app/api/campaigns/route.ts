import { NextResponse } from 'next/server'
import { getSessionMember, unauthorized, forbidden } from '@/lib/api/session'
import { fetchCampaigns } from '@/lib/data/campaigns'

export async function GET() {
  const member = await getSessionMember()
  if (!member) return unauthorized()
  if (!member.is_approved) return forbidden()

  const campaigns = await fetchCampaigns()
  return NextResponse.json(campaigns, {
    headers: {
      'Cache-Control': 'private, max-age=60, stale-while-revalidate=120',
    },
  })
}
