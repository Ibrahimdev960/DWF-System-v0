import { HydrationBoundary } from '@tanstack/react-query'
import { getCurrentMember } from '@/modules/auth/actions'
import { getQueryClient } from '@/lib/react-query/client'
import { prefetchDashboard, dehydrateState } from '@/lib/react-query/prefetch'
import { DashboardClient } from './DashboardClient'

export default async function DashboardPage() {
  const member = await getCurrentMember()
  if (!member) return null

  const queryClient = getQueryClient()
  await prefetchDashboard(queryClient, member)

  return (
    <HydrationBoundary state={dehydrateState(queryClient)}>
      <DashboardClient member={member} />
    </HydrationBoundary>
  )
}
