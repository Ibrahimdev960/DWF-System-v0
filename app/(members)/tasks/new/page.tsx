import { getMembers } from '@/modules/members/actions'
import { getCampaigns } from '@/modules/funds/actions'
import NewTaskPageClient from './NewTaskClient'

export default async function NewTaskPage() {
  const [members, campaigns] = await Promise.all([getMembers(), getCampaigns()])
  return <NewTaskPageClient members={members as any} campaigns={campaigns} />
}
