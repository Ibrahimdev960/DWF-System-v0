import { createServerClient } from '@/lib/supabase/server'
import { hasPermission } from '@/lib/auth/roles'
import { getRegionScope } from '@/lib/auth/region-scope'
import { effectiveCollectedAmountPkr } from '@/lib/funds/campaign-collected'
import type { CurrentMember } from '@/modules/auth/actions'

export type DashboardTask = {
  id: string
  title: string
  status: string
  due_date: string | null
}

export type DashboardCampaign = {
  id: string
  title_en: string
  title_ur: string
  status: string
  collected_amount_pkr: number
  target_amount_pkr: number
  families_helped: number
  target_families: number
}

export type DashboardNotification = {
  id: string
  title: string
  body: string
  type: string
  is_read: boolean
  link: string | null
  created_at: string
}

export type DashboardData = {
  activeCampaigns: DashboardCampaign[]
  activeCampaign: DashboardCampaign | null
  notifications: DashboardNotification[]
  unreadCount: number
  pendingTasks: DashboardTask[]
  fundSummary: {
    totalCollected: number
    totalFamilies: number
    activeCampaigns: number
  } | null
  activeCasesCount: number | null
  activeCampaignsCount: number
}

export async function fetchDashboardData(member: CurrentMember): Promise<DashboardData> {
  const supabase = await createServerClient()
  const userId = member.id
  const role = member.role

  const showFunds = hasPermission(role, 'funds:read_summary')
  const showCases = hasPermission(role, 'cases:read')
  const regionScope = getRegionScope(member)

  const [
    notificationsRes,
    tasksRes,
    campaignsRes,
    fundAggRes,
    familiesAggRes,
    activeCampaignCountRes,
    activeCasesCountRes,
  ] = await Promise.all([
    supabase
      .from('notifications')
      .select('id, title, body, type, is_read, link, created_at')
      .eq('recipient_id', userId)
      .order('created_at', { ascending: false })
      .limit(10),

    supabase
      .from('member_tasks')
      .select('id, title, status, due_date')
      .eq('assigned_to', userId)
      .in('status', ['pending', 'in_progress'])
      .order('due_date', { ascending: true, nullsFirst: false })
      .limit(5),

    supabase
      .from('campaigns')
      .select(
        'id, title_en, title_ur, status, collected_amount_pkr, target_amount_pkr, families_helped, target_families, donations(amount_pkr), distributions(amount_pkr)'
      )
      .order('created_at', { ascending: false })
      .limit(showFunds ? 12 : 6),

    showFunds
      ? supabase.from('donations').select('amount_pkr.sum()')
      : Promise.resolve({ data: null, error: null }),

    showFunds
      ? supabase.from('campaigns').select('families_helped.sum()')
      : Promise.resolve({ data: null, error: null }),

    supabase
      .from('campaigns')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'active'),

    showCases
      ? (() => {
          let q = supabase
            .from('cases')
            .select('*', { count: 'exact', head: true })
            .eq('status', 'active')
          if (regionScope.regionId) {
            q = q.eq('region_id', regionScope.regionId)
          }
          return q
        })()
      : Promise.resolve({ count: null, error: null }),
  ])

  const rawCampaigns = (campaignsRes.data ?? []) as (DashboardCampaign & {
    donations?: { amount_pkr: number | string }[] | null
    distributions?: { amount_pkr: number | string }[] | null
  })[]
  const campaigns: DashboardCampaign[] = rawCampaigns.map(row => {
    const { donations, distributions, ...rest } = row
    return {
      ...rest,
      collected_amount_pkr: effectiveCollectedAmountPkr({
        collected_amount_pkr: row.collected_amount_pkr,
        donations,
        distributions,
      }),
    }
  })
  const activeCampaigns = campaigns.filter(c => c.status === 'active')
  const notifications = (notificationsRes.data ?? []) as DashboardNotification[]

  const donationSumRow = fundAggRes.data?.[0] as { sum: number | null } | undefined
  const familiesSumRow = familiesAggRes.data?.[0] as { sum: number | null } | undefined

  return {
    activeCampaigns,
    activeCampaign: activeCampaigns[0] ?? null,
    notifications,
    unreadCount: notifications.filter(n => !n.is_read).length,
    pendingTasks: (tasksRes.data ?? []) as DashboardTask[],
    fundSummary: showFunds
      ? {
          totalCollected: Number(donationSumRow?.sum ?? 0),
          totalFamilies: Number(familiesSumRow?.sum ?? 0),
          activeCampaigns: activeCampaignCountRes.count ?? 0,
        }
      : null,
    activeCasesCount: showCases ? (activeCasesCountRes.count ?? 0) : null,
    activeCampaignsCount: activeCampaignCountRes.count ?? activeCampaigns.length,
  }
}
