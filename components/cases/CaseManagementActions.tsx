'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { assignCase, updateCaseStatus } from '@/modules/beneficiaries/actions'

type CaseStatus = 'active' | 'completed' | 'closed'

type AssignableMember = {
  id: string
  full_name_en: string | null
  role: string
  regions?: { name_en: string } | { name_en: string }[] | null
}

export function CaseManagementActions({
  caseId,
  currentStatus,
  assignedTo,
  assignableMembers,
  canAssign,
  canUpdateStatus,
}: {
  caseId: string
  currentStatus: CaseStatus
  assignedTo: string | null
  assignableMembers: AssignableMember[]
  canAssign: boolean
  canUpdateStatus: boolean
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [selectedMember, setSelectedMember] = useState(assignedTo ?? '')

  if (!canAssign && !canUpdateStatus) return null

  const run = (action: () => Promise<void>) => {
    startTransition(async () => {
      await action()
      router.refresh()
    })
  }

  const handleAssign = () => {
    const value = selectedMember || null
    if (value === assignedTo) return
    run(() => assignCase(caseId, value))
  }

  const setStatus = (status: CaseStatus) => {
    if (!confirm(`Change case status to "${status}"?`)) return
    run(() => updateCaseStatus(caseId, status))
  }

  return (
    <Card className="mb-4">
      {canAssign && (
        <>
          <h2 className="text-sm font-semibold text-gray-700 mb-3">Assignment</h2>
          <div className="flex gap-2 mb-4">
            <select
              value={selectedMember}
              onChange={e => setSelectedMember(e.target.value)}
              className="flex-1 text-sm rounded-lg border border-gray-200 px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-brand-green/30"
              disabled={isPending}
            >
              <option value="">Unassigned</option>
              {assignableMembers.map(m => (
                <option key={m.id} value={m.id}>
                  {m.full_name_en ?? 'Unnamed'} ({m.role.replace('_', ' ')})
                </option>
              ))}
            </select>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={isPending || selectedMember === (assignedTo ?? '')}
              onClick={handleAssign}
            >
              Save
            </Button>
          </div>
        </>
      )}

      {canUpdateStatus && (
        <>
          <h2 className="text-sm font-semibold text-gray-700 mb-2">Case Status</h2>
          <p className="text-xs text-gray-500 mb-3 capitalize">Current: {currentStatus}</p>
          <div className="flex flex-wrap gap-2">
            {currentStatus !== 'active' && (
              <Button
                size="sm"
                variant="outline"
                disabled={isPending}
                onClick={() => setStatus('active')}
              >
                Reactivate
              </Button>
            )}
            {currentStatus !== 'completed' && (
              <Button size="sm" disabled={isPending} onClick={() => setStatus('completed')}>
                Mark Completed
              </Button>
            )}
            {currentStatus !== 'closed' && (
              <Button
                size="sm"
                variant="outline"
                disabled={isPending}
                onClick={() => setStatus('closed')}
                className="text-red-600 border-red-200"
              >
                Close Case
              </Button>
            )}
          </div>
        </>
      )}
    </Card>
  )
}
