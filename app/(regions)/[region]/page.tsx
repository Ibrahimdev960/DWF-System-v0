import { createServerClient } from '@/lib/supabase/server'
import { getCurrentMember } from '@/modules/auth/actions'
import { TopBar } from '@/components/shared/TopBar'
import { StatCard } from '@/components/ui/StatCard'
import { Card } from '@/components/ui/Card'
import { CampaignProgress } from '@/components/ui/ProgressBar'
import { formatPKR } from '@/lib/utils'
import { notFound } from 'next/navigation'

const REGION_MAP: Record<string, { id: string; nameEn: string; nameUr: string }> = {
  rawalpindi: { id: '11111111-1111-1111-1111-111111111111', nameEn: 'Rawalpindi', nameUr: 'راولپنڈی' },
  mansehra:   { id: '22222222-2222-2222-2222-222222222222', nameEn: 'Mansehra',   nameUr: 'مانسہرہ' },
  karachi:    { id: '33333333-3333-3333-3333-333333333333', nameEn: 'Karachi',    nameUr: 'کراچی' },
  desal:      { id: '44444444-4444-4444-4444-444444444444', nameEn: 'Desal',      nameUr: 'دیسال' },
  abbottabad: { id: '55555555-5555-5555-5555-555555555555', nameEn: 'Abbottabad', nameUr: 'ایبٹ آباد' },
}

export default async function RegionalDashboardPage({ params }: { params: { region: string } }) {
  const region = REGION_MAP[params.region.toLowerCase()]
  if (!region) notFound()

  const [member, supabase] = await Promise.all([
    getCurrentMember(),
    createServerClient(),
  ])

  const [membersRes, casesRes, distributionsRes, campaignsRes] = await Promise.all([
    supabase.from('members').select('id', { count: 'exact' }).eq('region_id', region.id).eq('is_approved', true),
    supabase.from('cases').select('id, status', { count: 'exact' }).eq('region_id', region.id),
    supabase.from('distributions').select('amount_pkr').eq('region_id', region.id),
    supabase.from('campaigns').select('*').eq('region_id', region.id).eq('status', 'active'),
  ])

  const totalMembers = membersRes.count ?? 0
  const activeCases = (casesRes.data ?? []).filter(c => c.status === 'active').length
  const totalDistributed = (distributionsRes.data ?? []).reduce((s, d) => s + d.amount_pkr, 0)
  const activeCampaigns = campaignsRes.data ?? []

  return (
    <div className="page-content px-4 pb-8">
      <TopBar title={`${region.nameEn} Dashboard`} backHref="/" />

      <div className="pt-3 pb-4">
        <h1 className="text-2xl font-bold text-gray-900">{region.nameEn}</h1>
        <p className="text-sm text-gray-500" dir="rtl">{region.nameUr}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-5">
        <StatCard label="Members" value={totalMembers} color="text-brand-green" />
        <StatCard label="Active Cases" value={activeCases} color="text-amber-500" />
        <StatCard
          label="Total Distributed"
          value={formatPKR(totalDistributed)}
          color="text-blue-500"
          className="col-span-2"
        />
      </div>

      {activeCampaigns.length > 0 && (
        <div>
          <h2 className="font-semibold text-gray-900 mb-3">Active Campaigns</h2>
          <div className="space-y-3">
            {activeCampaigns.map(c => (
              <Card key={c.id}>
                <h3 className="font-medium text-gray-900 mb-3">{c.title_en}</h3>
                <CampaignProgress
                  collectedPkr={c.collected_amount_pkr}
                  targetPkr={c.target_amount_pkr}
                  familiesHelped={c.families_helped}
                  targetFamilies={c.target_families}
                />
              </Card>
            ))}
          </div>
        </div>
      )}

      {activeCampaigns.length === 0 && (
        <Card className="text-center py-8">
          <p className="text-gray-400 text-sm">No active campaigns in this region</p>
        </Card>
      )}
    </div>
  )
}
