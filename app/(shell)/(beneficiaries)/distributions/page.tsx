import { getCampaigns } from '@/modules/funds/actions'
import { getCurrentMember } from '@/modules/auth/actions'
import { getRegionScope } from '@/lib/auth/region-scope'
import DistributionsPageClient from './DistributionsClient'

export default async function DistributionsPage() {
  const [campaigns, member] = await Promise.all([getCampaigns(), getCurrentMember()])
  const scope = member ? getRegionScope(member) : null

  return (
    <DistributionsPageClient
      campaigns={campaigns}
      lockedRegionId={scope?.regionId ?? null}
      lockedRegionName={scope?.regionName ?? null}
    />
  )
}
