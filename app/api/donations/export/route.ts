import { NextRequest, NextResponse } from 'next/server'
import { fetchDonationsByCampaign } from '@/lib/data/donations'
import { buildCampaignDonationsCsv } from '@/lib/funds/campaign-donations-export'
import { getSessionMember, unauthorized, forbidden } from '@/lib/api/session'
import { hasPermission } from '@/lib/auth/roles'

function asciiFilename(label: string) {
  const base =
    label
      .normalize('NFKD')
      .replace(/[^\w\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .slice(0, 80) || 'campaign'
  return `DWF-donations-${base}-${new Date().toISOString().slice(0, 10)}.csv`
}

export async function GET(request: NextRequest) {
  const member = await getSessionMember()
  if (!member) return unauthorized()
  if (!hasPermission(member.role, 'funds:read_all')) return forbidden()

  const campaignId = request.nextUrl.searchParams.get('campaignId')
  if (!campaignId) {
    return NextResponse.json({ error: 'campaignId is required' }, { status: 400 })
  }

  const donations = await fetchDonationsByCampaign(campaignId)
  const first = donations[0]
  const title = first?.campaigns?.title_en ?? 'Other'
  const titleUr = first?.campaigns?.title_ur ?? null
  const subtotal = donations.reduce((s, d) => s + Number(d.amount_pkr), 0)

  const format = request.nextUrl.searchParams.get('format') ?? 'json'

  if (format === 'csv') {
    const csv = buildCampaignDonationsCsv(donations)
    const filename = asciiFilename(titleUr ?? title)
    return new NextResponse('\uFEFF' + csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Cache-Control': 'no-store',
      },
    })
  }

  return NextResponse.json({
    campaignId,
    title,
    titleUr,
    subtotal,
    count: donations.length,
    donations,
  })
}
