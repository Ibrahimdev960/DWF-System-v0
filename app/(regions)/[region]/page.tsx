import { createServerClient } from '@/lib/supabase/server'
import { getCurrentMember } from '@/modules/auth/actions'
import { TopBar } from '@/components/shared/TopBar'
import { StatCard } from '@/components/ui/StatCard'
import { Card } from '@/components/ui/Card'
import { CampaignProgress } from '@/components/ui/ProgressBar'
import { formatPKR } from '@/lib/utils'
import { notFound, redirect } from 'next/navigation'
import { REGION_BY_SLUG, getRegionDashboardHref } from '@/lib/regions/constants'
import { getRegionScope } from '@/lib/auth/region-scope'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'

export default async function RegionalDashboardPage(props: PageProps<'/[region]'>) {
  const { region: regionSlug } = await props.params
  const region = REGION_BY_SLUG[regionSlug.toLowerCase()]
  if (!region) notFound()

  const member = await getCurrentMember()
  if (!member) redirect('/login')

  const scope = getRegionScope(member)
  if (scope.isScoped && scope.regionId !== region.id) {
    redirect(scope.dashboardPath ?? '/')
  }

  const supabase = await createServerClient()

  const [membersRes, casesRes, distributionsRes, campaignsRes] = await Promise.all([
    supabase.from('members').select('id', { count: 'exact' }).eq('region_id', region.id).eq('is_approved', true),
    supabase.from('cases').select('id, status', { count: 'exact' }).eq('region_id', region.id),
    supabase.from('distributions').select('amount_pkr').eq('region_id', region.id),
    supabase.from('campaigns').select('*').eq('region_id', region.id).eq('status', 'active'),
  ])

  const totalMembers = membersRes.count ?? 0
  const activeCases = (casesRes.data ?? []).filter(c => c.status === 'active').length
  const totalDistributed = (distributionsRes.data ?? []).reduce((s, d) => s + Number(d.amount_pkr), 0)
  const activeCampaigns = campaignsRes.data ?? []

  return (
    <div className="page-content px-4 pb-8">
      <TopBar title={`${region.nameEn} Dashboard`} backHref="/" />

      <div className="pt-3 pb-4">
        <h1 className="text-2xl font-bold text-gray-900">{region.nameEn}</h1>
        <p className="text-sm text-gray-500" dir="rtl">{region.nameUr}</p>
      </div>

      <div className="flex gap-2 mb-4">
        <Link href="/cases" className="flex-1">
          <Button variant="outline" fullWidth size="sm">
            View Cases
          </Button>
        </Link>
        {scope.isScoped && (
          <Link href="/cases/new" className="flex-1">
            <Button fullWidth size="sm">
              + New Case
            </Button>
          </Link>
        )}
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

      {activeCampaigns.length > 0 ? (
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
      ) : (
        <Card className="text-center py-8">
          <p className="text-gray-400 text-sm">No active campaigns in this region</p>
        </Card>
      )}
    </div>
  )
}
