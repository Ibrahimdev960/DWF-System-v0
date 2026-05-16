import { getPendingMembers, getMembers, updateMemberRole } from '@/modules/members/actions'
import { getCurrentMember } from '@/modules/auth/actions'
import { redirect } from 'next/navigation'
import { TopBar } from '@/components/shared/TopBar'
import { Card } from '@/components/ui/Card'
import { RoleBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { PendingMemberCard } from '@/components/admin/PendingMemberCard'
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
          <div className="space-y-2">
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
        <div className="space-y-2">
          {approved.map(m => (
            <Card key={m.id}>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 rounded-full bg-brand-dark flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                  {(m.full_name_en ?? 'M').charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{m.full_name_en ?? 'Unnamed'}</p>
                  <p className="text-xs text-gray-400">{(m as { regions?: { name_en: string } }).regions?.name_en ?? 'No region'}</p>
                </div>
                <RoleBadge role={m.role} />
              </div>

              <form
                action={async (fd: FormData) => {
                  'use server'
                  const newRole = fd.get('role') as Role
                  await updateMemberRole(m.id, newRole)
                }}
                className="flex gap-2"
              >
                <select
                  name="role"
                  defaultValue={m.role}
                  className="flex-1 text-xs rounded-lg border border-gray-200 px-2 py-1.5 bg-white focus:outline-none"
                >
                  {ALL_ROLES.map(r => (
                    <option key={r} value={r}>{r.replace('_', ' ')}</option>
                  ))}
                </select>
                <Button type="submit" size="sm" variant="outline">
                  Update
                </Button>
              </form>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
