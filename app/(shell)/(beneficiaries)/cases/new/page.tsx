import { redirect } from 'next/navigation'
import { getCurrentMember } from '@/modules/auth/actions'
import { hasPermission } from '@/lib/auth/roles'
import { getRegionScope } from '@/lib/auth/region-scope'
import { NewCaseForm } from './NewCaseForm'

export default async function NewCasePage() {
  const member = await getCurrentMember()
  if (!member || !hasPermission(member.role, 'cases:write')) {
    redirect('/cases')
  }

  const scope = getRegionScope(member)

  return (
    <NewCaseForm
      lockedRegionId={scope.regionId}
      lockedRegionName={scope.regionName}
    />
  )
}
