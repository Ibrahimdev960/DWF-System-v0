import { QueryClient, dehydrate } from '@tanstack/react-query'
import { queryKeys } from '@/lib/react-query/keys'
import { fetchDashboardData } from '@/lib/data/dashboard'
import { fetchCampaigns } from '@/lib/data/campaigns'
import { fetchMemberTasks } from '@/lib/data/member-tasks'
import { fetchNotifications } from '@/lib/data/notifications'
import type { CurrentMember } from '@/modules/auth/actions'

export async function prefetchDashboard(queryClient: QueryClient, member: CurrentMember) {
  await queryClient.prefetchQuery({
    queryKey: queryKeys.dashboard,
    queryFn: () => fetchDashboardData(member),
  })
}

export async function prefetchCampaigns(queryClient: QueryClient) {
  await queryClient.prefetchQuery({
    queryKey: queryKeys.campaigns.all,
    queryFn: fetchCampaigns,
  })
}

export async function prefetchMemberTasks(
  queryClient: QueryClient,
  member: CurrentMember,
  mineOnly: boolean
) {
  await queryClient.prefetchQuery({
    queryKey: queryKeys.memberTasks.list(mineOnly),
    queryFn: () =>
      fetchMemberTasks({ assignedToMe: mineOnly, userId: member.id }),
  })
}

export async function prefetchNotifications(queryClient: QueryClient, userId: string) {
  await queryClient.prefetchQuery({
    queryKey: queryKeys.notifications,
    queryFn: () => fetchNotifications(userId),
  })
}

export function dehydrateState(queryClient: QueryClient) {
  return dehydrate(queryClient)
}
