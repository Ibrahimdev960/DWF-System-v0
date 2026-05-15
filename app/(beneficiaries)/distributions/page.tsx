import { getCampaigns } from '@/modules/funds/actions'
import DistributionsPageClient from './DistributionsClient'

export default async function DistributionsPage() {
  const campaigns = await getCampaigns()
  return <DistributionsPageClient campaigns={campaigns} />
}
