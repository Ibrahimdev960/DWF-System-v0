'use client'

import { useEffect, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Card } from '@/components/ui/Card'
import { RoleBadge } from '@/components/ui/Badge'
import { MemberAvatar } from '@/components/ui/MemberAvatar'
import { Button } from '@/components/ui/Button'
import { updateMemberRole } from '@/modules/members/actions'
import type { Role } from '@/lib/supabase/types'

export type AdminMemberRow = {
  id: string
  full_name_en: string | null
  role: Role
  regions?: { name_en: string } | null
}

type AdminMemberCardProps = {
  member: AdminMemberRow
  allRoles: Role[]
}

export function AdminMemberCard({ member, allRoles }: AdminMemberCardProps) {
  const router = useRouter()
  const [role, setRole] = useState<Role>(member.role)
  const [savedRole, setSavedRole] = useState<Role>(member.role)
  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    setRole(member.role)
    setSavedRole(member.role)
  }, [member.role])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (role === savedRole) return

    startTransition(async () => {
      await updateMemberRole(member.id, role)
      setSavedRole(role)
      router.refresh()
    })
  }

  return (
    <Card>
      <div className="flex items-center gap-3 mb-3">
        <MemberAvatar name={member.full_name_en} size="sm" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-900 truncate">
            {member.full_name_en ?? 'Unnamed'}
          </p>
          <p className="text-xs text-gray-400">{member.regions?.name_en ?? 'No region'}</p>
        </div>
        <RoleBadge role={role} />
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <select
          name="role"
          value={role}
          onChange={e => setRole(e.target.value as Role)}
          disabled={isPending}
          className="flex-1 text-xs rounded-lg border border-gray-200 px-2 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-brand-green/40 disabled:opacity-60"
        >
          {allRoles.map(r => (
            <option key={r} value={r}>
              {r.replace(/_/g, ' ')}
            </option>
          ))}
        </select>
        <Button
          type="submit"
          size="sm"
          variant="outline"
          loading={isPending}
          disabled={isPending || role === savedRole}
        >
          Update
        </Button>
      </form>
    </Card>
  )
}
