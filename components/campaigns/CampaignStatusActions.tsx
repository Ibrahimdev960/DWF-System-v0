'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { updateCampaignStatus } from '@/modules/funds/actions'

type CampaignStatus = 'active' | 'completed' | 'cancelled'

export function CampaignStatusActions({
  campaignId,
  currentStatus,
}: {
  campaignId: string
  currentStatus: CampaignStatus
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const setStatus = (status: CampaignStatus) => {
    const label = status === 'completed' ? 'complete' : status
    if (!confirm(`Mark this campaign as ${label}?`)) return

    startTransition(async () => {
      await updateCampaignStatus(campaignId, status)
      router.refresh()
    })
  }

  return (
    <Card className="mb-4">
      <h2 className="text-sm font-semibold text-gray-700 mb-3">Campaign Status</h2>
      <p className="text-xs text-gray-500 mb-3">
        Current: <span className="font-medium capitalize">{currentStatus}</span>
      </p>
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
          <Button
            size="sm"
            disabled={isPending}
            onClick={() => setStatus('completed')}
          >
            Mark Completed
          </Button>
        )}
        {currentStatus !== 'cancelled' && (
          <Button
            size="sm"
            variant="outline"
            disabled={isPending}
            onClick={() => setStatus('cancelled')}
            className="text-red-600 border-red-200"
          >
            Cancel Campaign
          </Button>
        )}
      </div>
    </Card>
  )
}
