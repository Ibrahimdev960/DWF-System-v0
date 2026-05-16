'use client'

import Link from 'next/link'
import { useMember } from '@/components/layout/MemberProvider'
import { useDonationsInfiniteQuery } from '@/hooks/queries/use-donations'
import { TopBar } from '@/components/shared/TopBar'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/Misc'
import { LoadMore } from '@/components/ui/LoadMore'
import { DonationEntryCard } from '@/components/funds/DonationEntryCard'
import { CampaignDonationsDownload } from '@/components/funds/CampaignDonationsDownload'
import { DistributionEntryCard } from '@/components/funds/DistributionEntryCard'
import { hasPermission } from '@/lib/auth/roles'
import { formatPKR } from '@/lib/utils'
import {
  groupDonationsByCampaign,
  isTreasuryDonation,
  toDonationEntry,
  toDistributionEntry,
} from '@/lib/funds/donation-list-utils'

export function DonationsListClient() {
  const member = useMember()
  const canRead = member ? hasPermission(member.role, 'funds:read_all') : false
  const {
    donations,
    distributions,
    summary,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    total,
    loaded,
  } = useDonationsInfiniteQuery(canRead)

  if (!member || (isLoading && donations.length === 0)) {
    return (
      <div className="page-content px-4 pb-8 animate-pulse space-y-4">
        <div className="h-14 bg-gray-100 rounded-xl" />
        <div className="h-24 bg-gray-100 rounded-2xl" />
        <div className="h-32 bg-gray-100 rounded-xl" />
      </div>
    )
  }

  if (!canRead) {
    return (
      <div className="page-content px-4 flex items-center justify-center">
        <EmptyState
          title="Access Restricted"
          description="Only Finance Secretary and Ameer can view donations."
          icon={<span className="text-5xl">🔒</span>}
        />
      </div>
    )
  }

  const treasuryLoaded = donations.filter(isTreasuryDonation)
  const otherLoaded = donations.filter(d => !isTreasuryDonation(d))
  const treasuryCount = summary?.treasuryDonationCount ?? treasuryLoaded.length

  const computedTreasuryTotal = treasuryLoaded.reduce((s, d) => s + Number(d.amount_pkr), 0)
  const computedDistTotal = distributions.reduce(
    (s, d) => s + Number((d as { amount_pkr: number }).amount_pkr),
    0
  )

  const incomeTotal =
    summary?.incomeTotal && summary.incomeTotal > 0
      ? summary.incomeTotal
      : computedTreasuryTotal

  const distTotal =
    summary?.distTotal && summary.distTotal > 0 ? summary.distTotal : computedDistTotal

  const incomeGroups = groupDonationsByCampaign(
    treasuryLoaded.length > 0 ? treasuryLoaded : donations
  )
  const otherGroups = otherLoaded.length > 0 ? groupDonationsByCampaign(otherLoaded) : []

  const ramadanCamp = distributions[0]?.campaigns as { title_en?: string; title_ur?: string } | null

  return (
    <div className="page-content px-4 pb-8">
      <TopBar
        title="Central Treasury"
        backHref="/"
        actions={
          <Link href="/donations/new">
            <Button size="sm">+ Add</Button>
          </Link>
        }
      />

      <div className="pt-2 pb-4 space-y-3">
        <div className="rounded-2xl bg-brand-green/10 border border-brand-green/20 px-5 py-4">
          <p className="text-gray-500 text-xs mb-1" dir="rtl">۱) کل جمع (عطیات)</p>
          <p className="text-brand-green text-2xl font-bold">{formatPKR(incomeTotal)}</p>
          <p className="text-gray-500 text-xs mt-1">
            {treasuryCount} donation entries — الف، ب، ج
          </p>
        </div>
        {distributions.length > 0 && (
          <div className="bg-amber-950/40 border border-amber-800/30 rounded-2xl px-5 py-4">
            <p className="text-amber-200/80 text-xs mb-1" dir="rtl">۲) رمضان تقسیم (اخراج — عطیہ نہیں)</p>
            <p className="text-amber-100 text-2xl font-bold">{formatPKR(distTotal)}</p>
            <p className="text-amber-200/60 text-xs mt-1">
              {summary?.distributionCount ?? distributions.length} beneficiaries
            </p>
          </div>
        )}
      </div>

      <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3 px-1" dir="rtl">
        ۱) جمع — عطیہ کنندگان
      </h2>

      {donations.length === 0 && !isLoading ? (
        <EmptyState
          title="No donations yet"
          description="Recorded donations will appear here."
          icon={<span className="text-5xl">💰</span>}
        />
      ) : (
        <div className="space-y-6 mb-6">
          {incomeGroups.map(group => (
            <section key={group.id}>
              <div className="flex items-center justify-between mb-2 px-1">
                <div className="min-w-0 flex-1 pr-2">
                  <h3 className="text-sm font-semibold text-gray-900" dir="rtl">
                    {group.titleUr ?? group.title}
                  </h3>
                  {group.titleUr && (
                    <p className="text-xs text-gray-400 truncate">{group.title}</p>
                  )}
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <CampaignDonationsDownload
                    campaignId={group.id}
                    campaignTitle={group.title}
                    loadedCount={group.items.length}
                  />
                  <div className="text-right">
                    <p className="text-sm font-bold text-brand-green">{formatPKR(group.subtotal)}</p>
                    <p className="text-xs text-gray-400">{group.items.length} loaded</p>
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-3">
                {group.items.map(d => (
                  <DonationEntryCard key={d.id} entry={toDonationEntry(d)} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {otherGroups.length > 0 && (
        <>
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3 px-1">
            Other donations
          </h2>
          <div className="space-y-6 mb-6">
            {otherGroups.map(group => (
              <section key={group.id}>
                <div className="flex items-center justify-between mb-2 px-1 gap-2">
                  <h3 className="text-sm font-semibold text-gray-900 min-w-0 flex-1" dir="rtl">
                    {group.titleUr ?? group.title}
                  </h3>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <CampaignDonationsDownload
                      campaignId={group.id}
                      campaignTitle={group.title}
                      loadedCount={group.items.length}
                    />
                    <p className="text-sm font-bold text-brand-green">{formatPKR(group.subtotal)}</p>
                  </div>
                </div>
                <div className="flex flex-col gap-3">
                  {group.items.map(d => (
                    <DonationEntryCard key={d.id} entry={toDonationEntry(d)} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        </>
      )}

      <LoadMore
        hasMore={!!hasNextPage}
        isLoading={isFetchingNextPage}
        onClick={() => fetchNextPage()}
        loaded={loaded}
        total={total}
      />

      {distributions.length > 0 && (
        <>
          <h2 className="text-xs font-semibold text-amber-700 uppercase tracking-wide mb-3 px-1 mt-6" dir="rtl">
            ۲) رمضان المبارک — امدادی تقسیم
          </h2>
          {ramadanCamp?.title_ur && (
            <p className="text-sm font-medium text-gray-800 mb-3 px-1" dir="rtl">
              {ramadanCamp.title_ur}
            </p>
          )}
          <div className="flex flex-col gap-3">
            {distributions.map(d => (
              <DistributionEntryCard key={d.id as string} entry={toDistributionEntry(d)} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
