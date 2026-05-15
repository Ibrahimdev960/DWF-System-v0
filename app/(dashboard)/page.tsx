import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getCurrentMember } from '@/modules/auth/actions'
import { getFundSummary, getCampaigns } from '@/modules/funds/actions'
import { getTasks } from '@/modules/members/actions'
import { getCases } from '@/modules/beneficiaries/actions'
import { getNotifications } from '@/modules/members/actions'
import { StatCard } from '@/components/ui/StatCard'
import { Card } from '@/components/ui/Card'
import { CampaignProgress } from '@/components/ui/ProgressBar'
import { StatusBadge } from '@/components/ui/Badge'
import { formatPKR, formatDate, timeAgo } from '@/lib/utils'
import { hasPermission } from '@/lib/auth/roles'

export default async function DashboardPage() {
  const member = await getCurrentMember()
  if (!member) redirect('/login')

  const role = member.role

  const [campaigns, notifications] = await Promise.all([
    getCampaigns(),
    getNotifications(),
  ])

  const activeCampaign = campaigns.find(c => c.status === 'active')
  const unreadCount = notifications.filter(n => !n.is_read).length

  // Role-aware data loading
  const showFunds = hasPermission(role, 'funds:read_summary')
  const showCases = hasPermission(role, 'cases:read')

  const fundSummary = showFunds ? await getFundSummary() : null
  const cases = showCases ? await getCases() : []
  const tasks = await getTasks(true)

  const pendingTasks = tasks.filter(t => t.status === 'pending' || t.status === 'in_progress')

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
        <Link href="/profile" className="relative">
          <div className="w-10 h-10 rounded-full bg-brand-dark flex items-center justify-center text-white text-sm font-semibold">
            {(member.full_name_en ?? 'M').charAt(0).toUpperCase()}
          </div>
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 rounded-full text-[9px] text-white flex items-center justify-center font-bold">
              {unreadCount}
            </span>
          )}
        </Link>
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
          {showCases && (
            <StatCard
              label="Active Cases"
              value={cases.filter(c => c.status === 'active').length}
              color="text-amber-500"
            />
          )}
        </div>
      )}

      {!fundSummary && (
        <div className="grid grid-cols-2 gap-3 mb-5">
          <StatCard label="Active Campaigns" value={campaigns.filter(c => c.status === 'active').length} color="text-purple-500" />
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
            {pendingTasks.slice(0, 3).map(task => (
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
      {notifications.filter(n => !n.is_read).length > 0 && (
        <div className="mb-5">
          <h2 className="font-semibold text-gray-900 mb-3">Notifications</h2>
          <div className="space-y-2">
            {notifications.filter(n => !n.is_read).slice(0, 3).map(notif => (
              <Card key={notif.id} padded={false} className="px-4 py-3 border-l-4 border-l-brand-green">
                <p className="text-sm font-medium text-gray-900">{notif.title}</p>
                <p className="text-xs text-gray-500 mt-0.5">{notif.body}</p>
                <p className="text-xs text-gray-300 mt-1">{timeAgo(notif.created_at)}</p>
              </Card>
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
