'use client'

import Link from 'next/link'
import { useDashboardQuery } from '@/hooks/queries/use-dashboard'
import type { CurrentMember } from '@/modules/auth/actions'
import { StatCard } from '@/components/ui/StatCard'
import { Card } from '@/components/ui/Card'
import { CampaignProgress } from '@/components/ui/ProgressBar'
import { StatusBadge } from '@/components/ui/Badge'
import { formatPKR, formatDate } from '@/lib/utils'
import { hasPermission } from '@/lib/auth/roles'
import { getRegionScope } from '@/lib/auth/region-scope'
import { NotificationItem } from '@/components/notifications/NotificationItem'
import type { NotificationRow } from '@/lib/data/notifications.types'

export function DashboardClient({ member }: { member: CurrentMember }) {
  const { data } = useDashboardQuery()
  if (!data) return null

  const role = member.role
  const {
    activeCampaign,
    notifications,
    unreadCount,
    pendingTasks,
    fundSummary,
    activeCasesCount,
    activeCampaignsCount,
  } = data

  const unreadNotifications = notifications.filter(n => !n.is_read)
  const regionScope = getRegionScope(member)

  return (
    <div className="page-content px-4 pb-6">
      {/* Header */}
      <div className="flex items-center justify-between pt-5 pb-4">
        <div>
          <p className="text-xs text-gray-400 uppercase tracking-wide">Dildar Welfare Foundation</p>
          <h1 className="text-xl font-bold text-gray-900">
            السلام علیکم, {member.full_name_en?.split(' ')[0] ?? 'Member'} 👋
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/notifications" className="relative p-2 text-gray-600 hover:text-brand-green" aria-label="Notifications">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 min-w-[16px] h-4 px-0.5 bg-red-500 rounded-full text-[9px] text-white flex items-center justify-center font-bold">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </Link>
          <Link href="/profile" className="w-10 h-10 rounded-full bg-brand-dark flex items-center justify-center text-white text-sm font-semibold">
            {(member.full_name_en ?? 'M').charAt(0).toUpperCase()}
          </Link>
        </div>
      </div>

      {/* Motto banner */}
      <div className="bg-brand-dark rounded-2xl px-5 py-4 mb-5 text-center">
        <p className="text-brand-green text-xs tracking-wider">بفیضان نظر بابا دلدار</p>
        <p className="text-white/60 text-[10px] mt-0.5">ہاتھوں میں ہاتھ ہو DWF کا ساتھ دو</p>
      </div>

      {/* Stats grid — role-aware */}
      {fundSummary && (
        <div className="grid grid-cols-2 gap-3 mb-5">
          <StatCard
            label="Total Collected"
            value={formatPKR(fundSummary.totalCollected)}
            color="text-brand-green"
          />
          <StatCard
            label="Families Helped"
            value={fundSummary.totalFamilies}
            color="text-blue-500"
            sub="across all campaigns"
          />
          <StatCard
            label="Active Campaigns"
            value={fundSummary.activeCampaigns}
            color="text-purple-500"
          />
          {activeCasesCount !== null && (
            <StatCard
              label="Active Cases"
              value={activeCasesCount}
              color="text-amber-500"
            />
          )}
        </div>
      )}

      {!fundSummary && (
        <div className="grid grid-cols-2 gap-3 mb-5">
          <StatCard label="Active Campaigns" value={activeCampaignsCount} color="text-purple-500" />
          <StatCard label="My Tasks" value={pendingTasks.length} color="text-amber-500" sub="pending" />
        </div>
      )}

      {/* Active Campaign */}
      {activeCampaign && (
        <Link href={`/campaigns/${activeCampaign.id}`}>
          <Card className="mb-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wide mb-0.5">Active Campaign</p>
                <h3 className="font-semibold text-gray-900">{activeCampaign.title_en}</h3>
                <p className="text-xs text-gray-500 mt-0.5" dir="rtl">{activeCampaign.title_ur}</p>
              </div>
              <StatusBadge status={activeCampaign.status} />
            </div>
            <CampaignProgress
              collectedPkr={activeCampaign.collected_amount_pkr}
              targetPkr={activeCampaign.target_amount_pkr}
              familiesHelped={activeCampaign.families_helped}
              targetFamilies={activeCampaign.target_families}
            />
          </Card>
        </Link>
      )}

      {/* My Tasks */}
      {pendingTasks.length > 0 && (
        <div className="mb-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-gray-900">My Tasks</h2>
            <Link href="/members/tasks" className="text-sm text-brand-green">View all</Link>
          </div>
          <div className="space-y-2">
            {pendingTasks.map(task => (
              <Card key={task.id} padded={false} className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 ${task.status === 'in_progress' ? 'bg-purple-400' : 'bg-yellow-400'}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{task.title}</p>
                    {task.due_date && (
                      <p className="text-xs text-gray-400 mt-0.5">Due: {formatDate(task.due_date)}</p>
                    )}
                  </div>
                  <StatusBadge status={task.status} />
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Notifications */}
      {unreadNotifications.length > 0 && (
        <div className="mb-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-gray-900">Notifications</h2>
            <Link href="/notifications" className="text-sm text-brand-green">View all</Link>
          </div>
          <div className="space-y-2">
            {unreadNotifications.slice(0, 3).map(notif => (
              <NotificationItem
                key={notif.id}
                notification={notif as NotificationRow}
                showType={false}
              />
            ))}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div>
        <h2 className="font-semibold text-gray-900 mb-3">Quick Actions</h2>
        <div className="grid grid-cols-2 gap-3">
          {hasPermission(role, 'funds:add_donation') && (
            <Link href="/donations/new">
              <Card className="text-center py-5">
                <div className="text-2xl mb-1">💰</div>
                <p className="text-sm font-medium text-gray-700">Add Donation</p>
              </Card>
            </Link>
          )}
          {hasPermission(role, 'campaigns:write') && (
            <Link href="/campaigns/new">
              <Card className="text-center py-5">
                <div className="text-2xl mb-1">🎯</div>
                <p className="text-sm font-medium text-gray-700">New Campaign</p>
              </Card>
            </Link>
          )}
          {hasPermission(role, 'cases:write') && (
            <Link href="/cases/new">
              <Card className="text-center py-5">
                <div className="text-2xl mb-1">❤️</div>
                <p className="text-sm font-medium text-gray-700">New Case</p>
              </Card>
            </Link>
          )}
          {regionScope.dashboardPath && (
            <Link href={regionScope.dashboardPath}>
              <Card className="text-center py-5">
                <div className="text-2xl mb-1">📍</div>
                <p className="text-sm font-medium text-gray-700">My Region</p>
              </Card>
            </Link>
          )}
          <Link href="/blood-donors">
            <Card className="text-center py-5">
              <div className="text-2xl mb-1">🩸</div>
              <p className="text-sm font-medium text-gray-700">Blood Donors</p>
            </Card>
          </Link>
        </div>
      </div>
    </div>
  )
}
