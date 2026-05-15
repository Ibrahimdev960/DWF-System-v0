import { getMembers } from '@/modules/members/actions'
import { getCurrentMember } from '@/modules/auth/actions'
import { TopBar } from '@/components/shared/TopBar'
import { Card } from '@/components/ui/Card'
import { RoleBadge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/Misc'
import { hasPermission } from '@/lib/auth/roles'
import type { Role } from '@/lib/supabase/types'
import Link from 'next/link'

export default async function MembersPage() {
  const [member, members] = await Promise.all([
    getCurrentMember(),
    getMembers(),
  ])

  if (!member || !hasPermission(member.role, 'members:read')) {
    return (
      <div className="page-content px-4 flex items-center justify-center">
        <EmptyState
          title="Access Restricted"
          description="You do not have permission to view members."
          icon={<span className="text-5xl">🔒</span>}
        />
      </div>
    )
  }

  type MemberRow = (typeof members)[number]
  const byRole = members.reduce<Record<string, MemberRow[]>>((acc, m) => {
    const key = m.role as string
    if (!acc[key]) acc[key] = []
    acc[key].push(m)
    return acc
  }, {})

  return (
    <div className="page-content px-4 pb-6">
      <TopBar title="Members" backHref="/" />
      <div className="pt-2 pb-4">
        <p className="text-sm text-gray-500">{members.length} approved members</p>
      </div>

      {members.length === 0 ? (
        <EmptyState title="No members yet" icon={<span className="text-5xl">👥</span>} />
      ) : (
        <div className="space-y-5">
          {Object.entries(byRole).map(([role, roleMembers]) => (
            <div key={role}>
              <div className="flex items-center gap-2 mb-2">
                <RoleBadge role={role as Role} />
                <span className="text-xs text-gray-400">{roleMembers.length}</span>
              </div>
              <div className="space-y-2">
                {roleMembers.map(m => (
                  <Link key={m.id} href={`/members/${m.id}`}>
                    <Card padded={false} className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-brand-dark flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                          {(m.full_name_en ?? 'M').charAt(0)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {m.full_name_en ?? 'Unnamed Member'}
                          </p>
                          {m.full_name_ur && (
                            <p className="text-xs text-gray-400 truncate" dir="rtl">
                              {m.full_name_ur}
                            </p>
                          )}
                          <p className="text-xs text-gray-400 mt-0.5">
                            {(m as any).regions?.name_en ?? 'No region'}
                          </p>
                        </div>
                        {m.blood_group && (
                          <span className="text-xs font-bold text-red-500 bg-red-50 px-2 py-0.5 rounded-full">
                            {m.blood_group}
                          </span>
                        )}
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
