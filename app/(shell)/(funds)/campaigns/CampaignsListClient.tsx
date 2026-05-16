'use client'

import Link from 'next/link'
import { useCampaignsInfiniteQuery } from '@/hooks/queries/use-campaigns'
import { LoadMore } from '@/components/ui/LoadMore'
import { useMember } from '@/components/layout/MemberProvider'
import { Card } from '@/components/ui/Card'
import { StatusBadge } from '@/components/ui/Badge'
import { CampaignProgress } from '@/components/ui/ProgressBar'
import { EmptyState } from '@/components/ui/Misc'
import { Button } from '@/components/ui/Button'
import { hasPermission } from '@/lib/auth/roles'
import { formatDate } from '@/lib/utils'
import { StickyPageHeader } from '@/components/shared/StickyPageHeader'

export function CampaignsListClient() {
  const member = useMember()
  const {
    campaigns,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    total,
    loaded,
  } = useCampaignsInfiniteQuery(!!member)

  if (!member || (isLoading && campaigns.length === 0)) {
    return (
      <div className="page-content px-4 pb-6 animate-pulse">
        <div className="h-10 bg-gray-100 rounded-xl mb-4" />
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-28 bg-gray-100 rounded-xl" />
          ))}
        </div>
      </div>
    )
  }

  const canCreate = hasPermission(member.role, 'campaigns:write')

  return (
    <div className="page-content px-4 pb-6">
      <StickyPageHeader>
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">Campaigns</h1>
          {canCreate && (
            <Link href="/campaigns/new">
              <Button size="sm">+ New</Button>
            </Link>
          )}
        </div>
      </StickyPageHeader>

      {campaigns.length === 0 ? (
        <EmptyState
          title="No campaigns yet"
          description="Active campaigns will appear here."
          icon={<span className="text-5xl">🎯</span>}
        />
      ) : (
        <div className="flex flex-col gap-4">
          {campaigns.map(c => (
            <Link key={c.id} href={`/campaigns/${c.id}`} className="block">
              <Card className="w-full">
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

      <LoadMore
        hasMore={!!hasNextPage}
        isLoading={isFetchingNextPage}
        onClick={() => fetchNextPage()}
        loaded={loaded}
        total={total}
      />
    </div>
  )
}
