'use client'
import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { TopBar } from '@/components/shared/TopBar'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import { ErrorMessage } from '@/components/ui/Misc'
import { Card } from '@/components/ui/Card'
import { addCase } from '@/modules/beneficiaries/actions'

const CATEGORIES = [
  { value: 'widow', label: 'Widow — بیوہ' },
  { value: 'orphan', label: 'Orphan — یتیم' },
  { value: 'sick', label: 'Sick / Ill — بیمار' },
  { value: 'laborer', label: 'Daily Laborer — مزدور' },
  { value: 'religious_worker', label: 'Religious Worker — دینی کارکن' },
  { value: 'other', label: 'Other — دیگر' },
]

const REGIONS = [
  { value: '', label: 'Select region' },
  { value: '11111111-1111-1111-1111-111111111111', label: 'Rawalpindi' },
  { value: '22222222-2222-2222-2222-222222222222', label: 'Mansehra' },
  { value: '33333333-3333-3333-3333-333333333333', label: 'Karachi' },
  { value: '44444444-4444-4444-4444-444444444444', label: 'Desal' },
  { value: '55555555-5555-5555-5555-555555555555', label: 'Abbottabad' },
]

export default function NewCasePage() {
  const router = useRouter()
  const [error, setError] = useState('')
  const [caseCode, setCaseCode] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    startTransition(async () => {
      try {
        const result = await addCase(new FormData(e.currentTarget))
        setCaseCode(result.caseCode)
      } catch (err: any) {
        setError(err.message)
      }
    })
  }

  if (caseCode) {
    return (
      <div className="page-content px-4 flex flex-col items-center justify-center min-h-[80vh]">
        <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-4">
          <span className="text-3xl">✅</span>
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-1">Case Registered</h2>
        <p className="text-sm text-gray-500 mb-4">Privacy protected — no names shared externally</p>
        <Card className="w-full text-center mb-6">
          <p className="text-xs text-gray-400 mb-1">Case Code</p>
          <p className="font-mono text-xl font-bold text-brand-green">{caseCode}</p>
          <p className="text-xs text-gray-400 mt-1">Use this code for all future references</p>
        </Card>
        <Button fullWidth onClick={() => router.push('/cases')} size="lg">View All Cases</Button>
        <Button fullWidth variant="ghost" onClick={() => setCaseCode(null)} className="mt-2">Register Another</Button>
      </div>
    )
  }

  return (
    <div className="page-content px-4 pb-8">
      <TopBar title="New Case" backHref="/cases" />
      <div className="pt-4">
        <div className="mb-5 p-3 bg-blue-50 rounded-xl">
          <p className="text-xs text-blue-700">
            <strong>Privacy Policy:</strong> No beneficiary names or photos are stored publicly. A private case code will be generated.
          </p>
        </div>

        {error && <div className="mb-4"><ErrorMessage message={error} /></div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Select label="Category" name="category" options={CATEGORIES} placeholder="Select category" required />
          <Select label="Region" name="region_id" options={REGIONS} required />
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1.5">
              Private Description (Urdu) — تفصیل
            </label>
            <textarea
              name="description"
              dir="rtl"
              rows={4}
              placeholder="صورتحال کی نجی تفصیل... (صرف مجاز افراد ہی دیکھ سکتے ہیں)"
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-green/40 resize-none"
            />
            <p className="text-xs text-gray-400 mt-1">This description is only visible to Field Coordinators and Ameer.</p>
          </div>
          <Button type="submit" fullWidth size="lg" loading={isPending}>Register Case (Private)</Button>
        </form>
      </div>
    </div>
  )
}
