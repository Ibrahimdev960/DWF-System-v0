'use client'

import Link from 'next/link'
import { useMember } from '@/components/layout/MemberProvider'
import { useMembersInfiniteQuery } from '@/hooks/queries/use-members'
import { TopBar } from '@/components/shared/TopBar'
import { Card } from '@/components/ui/Card'
import { RoleBadge } from '@/components/ui/Badge'
import { MemberAvatar } from '@/components/ui/MemberAvatar'
import { EmptyState } from '@/components/ui/Misc'
import { LoadMore } from '@/components/ui/LoadMore'
import { hasPermission } from '@/lib/auth/roles'
import type { Role } from '@/lib/supabase/types'
import type { MemberListRow } from '@/lib/data/members'

export function MembersListClient() {
  const member = useMember()
  const canRead = member ? hasPermission(member.role, 'members:read') : false
  const {
    members,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    total,
    loaded,
  } = useMembersInfiniteQuery(canRead)

  if (!member || (isLoading && members.length === 0)) {
    return (
      <div className="page-content px-4 pb-6 animate-pulse">
        <div className="h-14 bg-gray-100 rounded-xl mb-4" />
        <div className="space-y-3">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-16 bg-gray-100 rounded-xl" />
          ))}
        </div>
      </div>
    )
  }

  if (!canRead) {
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

  const byRole = members.reduce<Record<string, MemberListRow[]>>((acc, m) => {
    const key = m.role as string
    if (!acc[key]) acc[key] = []
    acc[key].push(m)
    return acc
  }, {})

  return (
    <div className="page-content px-4 pb-6">
      <TopBar title="Members" backHref="/profile" />
      <div className="pt-2 pb-4">
        <p className="text-sm text-gray-500">{total} approved members</p>
      </div>

      {members.length === 0 && !isLoading ? (
        <EmptyState title="No members yet" icon={<span className="text-5xl">👥</span>} />
      ) : (
        <div className="space-y-5">
          {Object.entries(byRole).map(([role, roleMembers]) => (
            <section key={role}>
              <div className="flex items-center gap-2 mb-2">
                <RoleBadge role={role as Role} />
                <span className="text-xs text-gray-400">{roleMembers.length}</span>
              </div>
              <div className="flex flex-col gap-3">
                {roleMembers.map(m => (
                  <Link key={m.id} href={`/members/${m.id}`} className="block">
                    <Card padded={false} className="px-4 py-3 w-full">
                      <div className="flex items-center gap-3">
                        <MemberAvatar name={m.full_name_en} size="sm" />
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
                            {m.regions?.name_en ?? 'No region'}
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
            </section>
          ))}
        </div>
      )}

      <LoadMore
        hasMore={!!hasNextPage}
        isLoading={isFetchingNextPage}
        onClick={() => fetchNextPage()}
        loaded={loaded}
        total={total}
      />
    </div>
  )
}
