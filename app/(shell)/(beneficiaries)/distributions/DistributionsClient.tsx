'use client'
import { useState, useTransition } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { TopBar } from '@/components/shared/TopBar'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import { ErrorMessage } from '@/components/ui/Misc'
import { logDistribution } from '@/modules/beneficiaries/actions'
import { formatPKR } from '@/lib/utils'
import { REGION_SELECT_OPTIONS } from '@/lib/regions/constants'

const CASE_STATUS_OPTIONS = [
  { value: 'active', label: 'Keep Active — جاری رکھیں' },
  { value: 'completed', label: 'Mark Completed — مکمل نشان کریں' },
]

interface DistributionPageProps {
  campaigns: { id: string; title_en: string }[]
  lockedRegionId: string | null
  lockedRegionName: string | null
}

export default function DistributionsPageClient({
  campaigns,
  lockedRegionId,
  lockedRegionName,
}: DistributionPageProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const caseId = searchParams.get('case')

  const [amount, setAmount] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [isPending, startTransition] = useTransition()

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    if (!caseId) { setError('No case selected. Go back and open a case first.'); return }
    if (!amount || Number(amount) <= 0) { setError('Enter a valid amount'); return }

    startTransition(async () => {
      try {
        const fd = new FormData(e.currentTarget)
        fd.set('case_id', caseId)
        await logDistribution(fd)
        setSuccess(true)
      } catch (err: any) {
        setError(err.message)
      }
    })
  }

  if (success) {
    return (
      <div className="page-content px-4 flex flex-col items-center justify-center min-h-[80vh]">
        <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-4">
          <span className="text-3xl">✅</span>
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-1">Distribution Logged</h2>
        <p className="text-sm text-gray-500 mb-2">خدمت خلق — Service recorded with dignity</p>
        <p className="text-xs text-gray-400 mb-6 text-center">
          No photos taken. No names shared. Dignity preserved.
        </p>
        <Button fullWidth size="lg" onClick={() => router.push('/cases')}>
          Back to Cases
        </Button>
      </div>
    )
  }

  return (
    <div className="page-content px-4 pb-8">
      <TopBar title="Log Distribution" backHref="/cases" />
      <div className="pt-4">
        {!caseId && (
          <div className="mb-4 p-3 bg-amber-50 border border-amber-100 rounded-xl">
            <p className="text-sm text-amber-700">
              Open a specific case and tap "Log Distribution" from there.
            </p>
          </div>
        )}

        {caseId && (
          <div className="mb-4 p-3 bg-green-50 border border-green-100 rounded-xl">
            <p className="text-xs text-green-700 font-medium">Recording distribution for case</p>
            <p className="text-xs text-green-600 font-mono mt-0.5">{caseId}</p>
          </div>
        )}

        {error && <div className="mb-4"><ErrorMessage message={error} /></div>}

        <div className="mb-4 p-3 bg-blue-50 border border-blue-100 rounded-xl">
          <p className="text-xs text-blue-700">
            🔒 <strong>Dignity Policy:</strong> No photos. No public names. Only amount and date are logged.
          </p>
        </div>

        {lockedRegionName && (
          <div className="mb-4 px-3 py-2.5 bg-red-50 border border-red-100 rounded-xl">
            <p className="text-xs text-red-800">
              Distribution will be recorded for <strong>{lockedRegionName}</strong>
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {lockedRegionId && <input type="hidden" name="region_id" value={lockedRegionId} />}
          <Input
            label="Amount Distributed (PKR)"
            name="amount_pkr"
            type="number"
            placeholder="10000"
            min="1"
            required
            value={amount}
            onChange={e => setAmount(e.target.value)}
            hint={amount ? `= ${formatPKR(Number(amount))}` : undefined}
          />
          <Input
            label="Distribution Date"
            name="distributed_at"
            type="date"
            defaultValue={new Date().toISOString().split('T')[0]}
            required
          />
          <Select
            label="Link to Campaign (Optional)"
            name="campaign_id"
            placeholder="No campaign"
            options={campaigns.map(c => ({ value: c.id, label: c.title_en }))}
          />
          {!lockedRegionId && (
            <Select label="Region" name="region_id" options={REGION_SELECT_OPTIONS} />
          )}
          <Select
            label="Update Case Status"
            name="case_status"
            options={CASE_STATUS_OPTIONS}
            defaultValue="active"
          />
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1.5">
              Notes (Optional — private)
            </label>
            <textarea
              name="notes"
              rows={2}
              placeholder="Any private notes about this distribution..."
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green/40 resize-none"
            />
          </div>
          <Button type="submit" fullWidth size="lg" loading={isPending} disabled={!caseId}>
            Log Distribution
          </Button>
        </form>
      </div>
    </div>
  )
}
