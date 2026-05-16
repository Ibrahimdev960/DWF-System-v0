import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getCampaignById, getDonations } from '@/modules/funds/actions'
import { getCurrentMember } from '@/modules/auth/actions'
import { TopBar } from '@/components/shared/TopBar'
import { Card } from '@/components/ui/Card'
import { StatusBadge } from '@/components/ui/Badge'
import { CampaignProgress } from '@/components/ui/ProgressBar'
import { ImpactCard } from '@/components/shared/ImpactCard'
import { Button } from '@/components/ui/Button'
import { hasPermission } from '@/lib/auth/roles'
import { formatPKR, formatDate } from '@/lib/utils'
import { CampaignStatusActions } from '@/components/campaigns/CampaignStatusActions'

export default async function CampaignDetailPage(props: PageProps<'/campaigns/[id]'>) {
  const { id } = await props.params

  const [campaign, member] = await Promise.all([
    getCampaignById(id).catch(() => null),
    getCurrentMember(),
  ])

  if (!campaign || !member) notFound()

  const donations = hasPermission(member.role, 'funds:read_all')
    ? (await getDonations()).filter(d => d.campaign_id === id)
    : []

  return (
    <div className="page-content px-4 pb-8">
      <TopBar title={campaign.title_en} backHref="/campaigns" />

      <div className="pt-2 pb-4">
        <div className="flex items-center gap-2 mb-1">
          <StatusBadge status={campaign.status} />
          {(campaign as any).regions && (
            <span className="text-xs text-gray-400">{(campaign as any).regions.name_en}</span>
          )}
        </div>
        <h1 className="text-xl font-bold text-gray-900">{campaign.title_en}</h1>
        <p className="text-sm text-gray-500 mt-0.5" dir="rtl">{campaign.title_ur}</p>
        {campaign.description_ur && (
          <p className="text-sm text-gray-600 mt-2" dir="rtl">{campaign.description_ur}</p>
        )}
        <p className="text-xs text-gray-400 mt-2">
          {formatDate(campaign.start_date)}{campaign.end_date ? ` → ${formatDate(campaign.end_date)}` : ''}
        </p>
      </div>

      <Card className="mb-4">
        <h2 className="font-semibold text-gray-900 mb-4">Progress</h2>
        <CampaignProgress
          collectedPkr={campaign.collected_amount_pkr}
          targetPkr={campaign.target_amount_pkr}
          familiesHelped={campaign.families_helped}
          targetFamilies={campaign.target_families}
        />
      </Card>

      {hasPermission(member.role, 'campaigns:write') && (
        <CampaignStatusActions
          campaignId={id}
          currentStatus={campaign.status as 'active' | 'completed' | 'cancelled'}
        />
      )}

      {/* Impact Card */}
      <div className="mb-4">
        <h2 className="font-semibold text-gray-900 mb-3">Impact Summary</h2>
        <ImpactCard
          campaignName={campaign.title_en}
          familiesHelped={campaign.families_helped}
          totalDistributed={campaign.collected_amount_pkr}
          region={(campaign as any).regions?.name_en}
          date={campaign.start_date}
        />
      </div>

      {/* Add donation button */}
      {hasPermission(member.role, 'funds:add_donation') && campaign.status === 'active' && (
        <Link href={`/donations/new?campaign=${id}`}>
          <Button fullWidth className="mb-4">Add Donation to This Campaign</Button>
        </Link>
      )}

      {/* Donation list (finance/ameer only) */}
      {donations.length > 0 && (
        <div>
          <h2 className="font-semibold text-gray-900 mb-3">Donations ({donations.length})</h2>
          <div className="space-y-2">
            {donations.map(d => (
              <Card key={d.id} padded={false} className="px-4 py-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{formatPKR(d.amount_pkr)}</p>
                    <p className="text-xs text-gray-500">{d.donor_name ?? 'Anonymous'} · {d.channel.replace('_', ' ')}</p>
                    <p className="text-xs text-gray-300 mt-0.5">{formatDate(d.donated_at)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-mono text-gray-400">{d.receipt_number}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
