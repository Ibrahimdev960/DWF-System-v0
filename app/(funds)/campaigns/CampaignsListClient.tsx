'use client'

import Link from 'next/link'
import { useCampaignsQuery } from '@/hooks/queries/use-campaigns'
import type { CurrentMember } from '@/modules/auth/actions'
import { Card } from '@/components/ui/Card'
import { StatusBadge } from '@/components/ui/Badge'
import { CampaignProgress } from '@/components/ui/ProgressBar'
import { EmptyState } from '@/components/ui/Misc'
import { Button } from '@/components/ui/Button'
import { hasPermission } from '@/lib/auth/roles'
import { formatDate } from '@/lib/utils'

export function CampaignsListClient({ member }: { member: CurrentMember }) {
  const { data: campaigns = [] } = useCampaignsQuery()
  const canCreate = hasPermission(member.role, 'campaigns:write')

  return (
    <div className="page-content px-4 pb-6">
      <div className="flex items-center justify-between pt-5 pb-4">
        <h1 className="text-xl font-bold text-gray-900">Campaigns</h1>
        {canCreate && (
          <Link href="/campaigns/new">
            <Button size="sm">+ New</Button>
          </Link>
        )}
      </div>

      {campaigns.length === 0 ? (
        <EmptyState
          title="No campaigns yet"
          description="Active campaigns will appear here."
          icon={<span className="text-5xl">🎯</span>}
        />
      ) : (
        <div className="space-y-3">
          {campaigns.map(c => (
            <Link key={c.id} href={`/campaigns/${c.id}`}>
              <Card>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0 pr-2">
                    <h3 className="font-semibold text-gray-900 truncate">{c.title_en}</h3>
                    <p className="text-xs text-gray-500 mt-0.5" dir="rtl">{c.title_ur}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      {(c as any).regions?.name_en ?? 'All regions'} · Started {formatDate(c.start_date)}
                    </p>
                  </div>
                  <StatusBadge status={c.status} />
                </div>
                <CampaignProgress
                  collectedPkr={c.collected_amount_pkr}
                  targetPkr={c.target_amount_pkr}
                  familiesHelped={c.families_helped}
                  targetFamilies={c.target_families}
                />
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
