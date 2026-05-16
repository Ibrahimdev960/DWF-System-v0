import { HydrationBoundary } from '@tanstack/react-query'
import { getCurrentMember } from '@/modules/auth/actions'
import { getQueryClient } from '@/lib/react-query/client'
import { prefetchCampaigns, dehydrateState } from '@/lib/react-query/prefetch'
import { CampaignsListClient } from './CampaignsListClient'

export default async function CampaignsPage() {
  const member = await getCurrentMember()
  if (!member) return null

  const queryClient = getQueryClient()
  await prefetchCampaigns(queryClient)

  return (
    <HydrationBoundary state={dehydrateState(queryClient)}>
      <CampaignsListClient member={member} />
    </HydrationBoundary>
  )
}
