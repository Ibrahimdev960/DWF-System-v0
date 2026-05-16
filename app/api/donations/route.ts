import { NextRequest, NextResponse } from 'next/server'
import {
  fetchDonationsPage,
  fetchCentralTreasuryDistributions,
  fetchDonationsTreasurySummary,
} from '@/lib/data/donations'
import { getSessionMember, unauthorized, forbidden } from '@/lib/api/session'
import { hasPermission } from '@/lib/auth/roles'
import { parsePaginationParams } from '@/lib/api/pagination'

export async function GET(request: NextRequest) {
  const member = await getSessionMember()
  if (!member) return unauthorized()
  if (!hasPermission(member.role, 'funds:read_all')) return forbidden()

  const { limit, offset } = parsePaginationParams(request.nextUrl.searchParams)
  const distLimit = Math.min(100, parseInt(request.nextUrl.searchParams.get('distLimit') ?? '100', 10) || 100)

  const [donations, distributions, summary] = await Promise.all([
    fetchDonationsPage(limit, offset),
    fetchCentralTreasuryDistributions(distLimit, 0),
    offset === 0 ? fetchDonationsTreasurySummary() : Promise.resolve(null),
  ])

  return NextResponse.json({
    donations,
    distributions,
    summary,
  })
}
