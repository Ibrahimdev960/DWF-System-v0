import { getPendingMembers, getMembers } from '@/modules/members/actions'
import { getCurrentMember } from '@/modules/auth/actions'
import { redirect } from 'next/navigation'
import { TopBar } from '@/components/shared/TopBar'
import { PendingMemberCard } from '@/components/admin/PendingMemberCard'
import { AdminMemberCard } from '@/components/admin/AdminMemberCard'
import type { Role } from '@/lib/supabase/types'

const ALL_ROLES: Role[] = [
  'committee_member',
  'field_coordinator',
  'regional_naib',
  'finance_secretary',
  'medical_volunteer',
  'ameer',
]

export default async function AdminUsersPage() {
  const member = await getCurrentMember()
  if (!member || member.role !== 'ameer') redirect('/')

  const [pending, approved] = await Promise.all([
    getPendingMembers(),
    getMembers(),
  ])

  return (
    <div className="page-content px-4 pb-8">
      <TopBar title="User Management" backHref="/profile" />

      {pending.length > 0 && (
        <div className="mt-4 mb-6">
          <div className="flex items-center gap-2 mb-3">
            <h2 className="font-semibold text-gray-900">Pending Approvals</h2>
            <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-medium">
              {pending.length}
            </span>
          </div>
          <div className="flex flex-col gap-3">
            {pending.map(m => (
              <PendingMemberCard key={m.id} member={m} />
            ))}
          </div>
        </div>
      )}

      {pending.length === 0 && (
        <div className="mt-4 mb-6 p-4 bg-green-50 rounded-2xl text-center">
          <p className="text-sm text-green-700 font-medium">No pending approvals</p>
        </div>
      )}

      <div>
        <h2 className="font-semibold text-gray-900 mb-3">
          All Members ({approved.length})
        </h2>
        <div className="flex flex-col gap-3">
          {approved.map(m => (
            <AdminMemberCard
              key={m.id}
              member={{
                id: m.id,
                full_name_en: m.full_name_en,
                role: m.role,
                regions: (m as { regions?: { name_en: string } | null }).regions,
              }}
              allRoles={ALL_ROLES}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
