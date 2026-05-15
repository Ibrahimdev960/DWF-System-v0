'use client'
import { useState, useTransition } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { TopBar } from '@/components/shared/TopBar'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import { ErrorMessage } from '@/components/ui/Misc'
import { Card } from '@/components/ui/Card'
import { addDonation } from '@/modules/funds/actions'
import { formatPKR } from '@/lib/utils'

const CHANNELS = [
  { value: 'easypaisa', label: 'Easypaisa — ایزی پیسہ' },
  { value: 'jazzcash', label: 'JazzCash — جاز کیش' },
  { value: 'bank_transfer', label: 'Bank Transfer — بینک' },
  { value: 'cash', label: 'Cash — نقد' },
]

const REGIONS = [
  { value: '', label: 'Select region' },
  { value: '11111111-1111-1111-1111-111111111111', label: 'Rawalpindi' },
  { value: '22222222-2222-2222-2222-222222222222', label: 'Mansehra' },
  { value: '33333333-3333-3333-3333-333333333333', label: 'Karachi' },
  { value: '44444444-4444-4444-4444-444444444444', label: 'Desal' },
  { value: '55555555-5555-5555-5555-555555555555', label: 'Abbottabad' },
]

export default function NewDonationPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const campaignId = searchParams.get('campaign')

  const [error, setError] = useState('')
  const [receipt, setReceipt] = useState<string | null>(null)
  const [amount, setAmount] = useState('')
  const [isPending, startTransition] = useTransition()

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    if (!amount || Number(amount) <= 0) { setError('Please enter a valid amount'); return }

    startTransition(async () => {
      try {
        const result = await addDonation(new FormData(e.currentTarget))
        setReceipt(result.receiptNumber)
      } catch (err: any) {
        setError(err.message)
      }
    })
  }

  if (receipt) {
    return (
      <div className="page-content px-4 pb-8 flex flex-col items-center justify-center min-h-[80vh]">
        <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-4">
          <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-1">Donation Recorded!</h2>
        <p className="text-sm text-gray-500 mb-4">جزاکم اللہ خیرا</p>
        <Card className="w-full text-center mb-6">
          <p className="text-xs text-gray-400 mb-1">Receipt Number</p>
          <p className="font-mono text-lg font-bold text-brand-green">{receipt}</p>
          <p className="text-xs text-gray-400 mt-1">Share with donor for their records</p>
        </Card>
        <Button fullWidth onClick={() => router.push('/campaigns')} size="lg">
          Back to Campaigns
        </Button>
        <Button fullWidth variant="ghost" onClick={() => { setReceipt(null); setAmount('') }} className="mt-2">
          Add Another Donation
        </Button>
      </div>
    )
  }

  return (
    <div className="page-content px-4 pb-8">
      <TopBar title="Add Donation" backHref="/donations" />
      <div className="pt-4">
        {campaignId && (
          <div className="mb-4 px-3 py-2 bg-green-50 rounded-xl text-xs text-green-700">
            Linked to active campaign
          </div>
        )}
        {error && <div className="mb-4"><ErrorMessage message={error} /></div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          {campaignId && <input type="hidden" name="campaign_id" value={campaignId} />}

          <Input
            label="Amount (PKR)"
            name="amount_pkr"
            type="number"
            placeholder="10000"
            min="1"
            required
            value={amount}
            onChange={e => setAmount(e.target.value)}
            hint={amount ? `= ${formatPKR(Number(amount))}` : undefined}
          />
          <Select label="Payment Channel" name="channel" options={CHANNELS} required />
          <Input label="Donor Name (Optional)" name="donor_name" placeholder="Leave blank for anonymous" />
          <Input label="Donor Phone (Optional)" name="donor_phone" type="tel" placeholder="03XX XXXXXXX" />
          <Select label="Donor's Region" name="region_id" options={REGIONS} />
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1.5">Notes</label>
            <textarea
              name="notes"
              rows={2}
              placeholder="Any additional notes..."
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-green/40 resize-none"
            />
          </div>
          <Button type="submit" fullWidth size="lg" loading={isPending}>
            Record Donation & Generate Receipt
          </Button>
        </form>
      </div>
    </div>
  )
}
