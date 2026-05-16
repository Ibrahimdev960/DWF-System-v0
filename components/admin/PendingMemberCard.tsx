'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { formatDate } from '@/lib/utils'
import { approveMember, rejectMember } from '@/modules/members/actions'

type PendingMember = {
  id: string
  full_name_en: string | null
  phone: string
  created_at: string
  regions?: { name_en: string } | null
}

export function PendingMemberCard({ member }: { member: PendingMember }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const run = (action: () => Promise<void>) => {
    startTransition(async () => {
      await action()
      router.refresh()
    })
  }

  return (
    <Card>
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center text-sm font-bold text-gray-600 flex-shrink-0">
          {(member.full_name_en ?? 'M').charAt(0)}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-900">{member.full_name_en ?? 'Unnamed'}</p>
          <p className="text-xs text-gray-500">{member.phone}</p>
          <p className="text-xs text-gray-400">
            {member.regions?.name_en ?? 'No region'} · {formatDate(member.created_at)}
          </p>
        </div>
      </div>
      <div className="mt-3 flex gap-2">
        <Button
          type="button"
          size="sm"
          fullWidth
          loading={isPending}
          onClick={() => run(() => approveMember(member.id))}
        >
          Approve
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          fullWidth
          disabled={isPending}
          onClick={() => {
            if (confirm(`Reject ${member.full_name_en ?? 'this member'}? Their account will be removed.`)) {
              run(() => rejectMember(member.id))
            }
          }}
          className="text-red-600 border-red-200 hover:bg-red-50"
        >
          Reject
        </Button>
      </div>
    </Card>
  )
}
