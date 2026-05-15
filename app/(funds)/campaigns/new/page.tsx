'use client'
import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { TopBar } from '@/components/shared/TopBar'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import { ErrorMessage } from '@/components/ui/Misc'
import { createCampaign } from '@/modules/funds/actions'

const REGIONS = [
  { value: '', label: 'All Regions' },
  { value: '11111111-1111-1111-1111-111111111111', label: 'Rawalpindi' },
  { value: '22222222-2222-2222-2222-222222222222', label: 'Mansehra' },
  { value: '33333333-3333-3333-3333-333333333333', label: 'Karachi' },
  { value: '44444444-4444-4444-4444-444444444444', label: 'Desal' },
  { value: '55555555-5555-5555-5555-555555555555', label: 'Abbottabad' },
]

export default function NewCampaignPage() {
  const router = useRouter()
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    startTransition(async () => {
      try {
        await createCampaign(new FormData(e.currentTarget))
        router.push('/campaigns')
      } catch (err: any) {
        setError(err.message)
      }
    })
  }

  return (
    <div className="page-content px-4 pb-8">
      <TopBar title="New Campaign" backHref="/campaigns" />
      <div className="pt-4">
        <p className="text-sm text-gray-500 mb-6">Create a new welfare campaign</p>
        {error && <div className="mb-4"><ErrorMessage message={error} /></div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Title (English)" name="title_en" placeholder="e.g. Ramadan 2026" required />
          <Input label="Title (Urdu)" name="title_ur" placeholder="رمضان 2026" dir="rtl" required />
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1.5">Description (Urdu)</label>
            <textarea
              name="description_ur"
              dir="rtl"
              rows={3}
              placeholder="مہم کی تفصیل..."
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-green/40 focus:border-brand-green resize-none"
            />
          </div>
          <Input label="Target Families" name="target_families" type="number" placeholder="50" min="1" required />
          <Input label="Target Amount (PKR)" name="target_amount_pkr" type="number" placeholder="500000" min="1" required />
          <Input label="Start Date" name="start_date" type="date" required />
          <Input label="End Date (Optional)" name="end_date" type="date" />
          <Select label="Region" name="region_id" options={REGIONS} />
          <Button type="submit" fullWidth size="lg" loading={isPending}>Create Campaign</Button>
        </form>
      </div>
    </div>
  )
}
