import { redirect } from 'next/navigation'
import { getCurrentMember } from '@/modules/auth/actions'
import { getFundSummary, getCampaigns } from '@/modules/funds/actions'
import { getCases } from '@/modules/beneficiaries/actions'
import { getMembers } from '@/modules/members/actions'
import { TopBar } from '@/components/shared/TopBar'
import { Card } from '@/components/ui/Card'
import { StatCard } from '@/components/ui/StatCard'
import { ImpactCard } from '@/components/shared/ImpactCard'
import { hasPermission } from '@/lib/auth/roles'
import { formatPKR, formatDate } from '@/lib/utils'

export default async function ReportsPage() {
  const member = await getCurrentMember()
  if (!member || !hasPermission(member.role, 'reports:full')) redirect('/')

  const [summary, campaigns, cases, members] = await Promise.all([
    getFundSummary(),
    getCampaigns(),
    getCases(),
    getMembers(),
  ])

  const completed = campaigns.filter(c => c.status === 'completed')
  const active = campaigns.filter(c => c.status === 'active')
  const activeCases = cases.filter(c => c.status === 'active')

  const totalDistributed = campaigns.reduce((s, c) => s + c.collected_amount_pkr, 0)

  const byRegion = members.reduce((acc, m) => {
    const region = (m as any).regions?.name_en ?? 'Unknown'
    acc[region] = (acc[region] ?? 0) + 1
    return acc
  }, {} as Record<string, number>)

  return (
    <div className="page-content px-4 pb-8">
      <TopBar title="Impact Reports" backHref="/profile" />

      <div className="pt-4 pb-2">
        <p className="text-xs text-gray-400">Complete foundation statistics</p>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 gap-3 mb-5">
        <StatCard label="Total Collected" value={formatPKR(summary.totalCollected)} color="text-brand-green" />
        <StatCard label="Families Helped" value={summary.totalFamilies} color="text-blue-500" />
        <StatCard label="Total Campaigns" value={campaigns.length} color="text-purple-500" sub={`${active.length} active`} />
        <StatCard label="Total Members" value={members.length} color="text-amber-500" />
      </div>

      {/* Campaigns breakdown */}
      <Card className="mb-4">
        <h2 className="font-semibold text-gray-900 mb-3">Campaigns Breakdown</h2>
        <div className="space-y-2">
          {campaigns.map(c => (
            <div key={c.id} className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0">
              <div className="flex-1 min-w-0 pr-2">
                <p className="text-sm font-medium text-gray-900 truncate">{c.title_en}</p>
                <p className="text-xs text-gray-400">{formatDate(c.start_date)}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-sm font-bold text-brand-green">{formatPKR(c.collected_amount_pkr)}</p>
                <p className="text-xs text-gray-400">{c.families_helped} families</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Cases by category */}
      <Card className="mb-4">
        <h2 className="font-semibold text-gray-900 mb-3">Cases Summary</h2>
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Active', value: activeCases.length, color: 'text-green-600' },
            { label: 'Completed', value: cases.filter(c => c.status === 'completed').length, color: 'text-blue-600' },
            { label: 'Total', value: cases.length, color: 'text-gray-700' },
          ].map(s => (
            <div key={s.label} className="text-center">
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-gray-400">{s.label}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Members by region */}
      <Card className="mb-5">
        <h2 className="font-semibold text-gray-900 mb-3">Members by Region</h2>
        <div className="space-y-2">
          {Object.entries(byRegion).map(([region, count]) => (
            <div key={region} className="flex justify-between items-center">
              <span className="text-sm text-gray-700">{region}</span>
              <span className="text-sm font-semibold text-gray-900">{Number(count)} members</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Shareable impact card */}
      <div className="mb-4">
        <h2 className="font-semibold text-gray-900 mb-3">Shareable Impact Card</h2>
        <ImpactCard
          campaignName="All Campaigns Combined"
          familiesHelped={summary.totalFamilies}
          totalDistributed={totalDistributed}
          date={new Date().toISOString()}
        />
        <p className="text-xs text-gray-400 text-center mt-2">
          Screenshot and share — no beneficiary names disclosed
        </p>
      </div>
    </div>
  )
}
