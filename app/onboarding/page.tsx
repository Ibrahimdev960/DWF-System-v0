'use client'
import { useTransition, useState } from 'react'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import { ErrorMessage } from '@/components/ui/Misc'
import { createMemberProfile } from '@/modules/auth/actions'
import { BLOOD_GROUPS } from '@/lib/utils'
import { AuthBranding } from '@/components/auth/AuthBranding'

const REGIONS = [
  { value: '11111111-1111-1111-1111-111111111111', label: 'Rawalpindi — راولپنڈی' },
  { value: '22222222-2222-2222-2222-222222222222', label: 'Mansehra — مانسہرہ' },
  { value: '33333333-3333-3333-3333-333333333333', label: 'Karachi — کراچی' },
  { value: '44444444-4444-4444-4444-444444444444', label: 'Desal — دیسال' },
  { value: '55555555-5555-5555-5555-555555555555', label: 'Abbottabad — ایبٹ آباد' },
]

export default function OnboardingPage() {
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    const form = e.currentTarget
    const nameEn = (form.elements.namedItem('full_name_en') as HTMLInputElement).value
    if (!nameEn.trim()) { setError('Name is required'); return }

    startTransition(async () => {
      try {
        await createMemberProfile(new FormData(form))
      } catch (err: any) {
        setError(err.message)
      }
    })
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col px-4 pt-8 pb-12">
      <AuthBranding size="md" className="mb-5" />

      <form onSubmit={handleSubmit} className="flex-1 bg-white rounded-2xl border border-gray-100 shadow-sm px-6 py-8 space-y-4">
        <h2 className="text-xl font-semibold text-gray-900">Complete Your Profile</h2>
        <p className="text-sm text-gray-500 -mt-2 mb-2">Help us know you better — اپنی معلومات درج کریں</p>
        {error && <ErrorMessage message={error} />}

        <Input
          label="Full Name (English)"
          name="full_name_en"
          placeholder="e.g. Abdul Waheed"
          required
        />
        <Input
          label="Contact Phone Number"
          name="phone"
          type="tel"
          placeholder="03XX XXXXXXX"
          required
          hint="Pakistani number (03XX format) — for member directory"
        />
        <Input
          label="Full Name (Urdu — اختیاری)"
          name="full_name_ur"
          placeholder="عبدالواحد"
          dir="rtl"
        />
        <Select
          label="Your Region"
          name="region_id"
          options={REGIONS}
          placeholder="Select your city"
        />
        <Select
          label="Blood Group (Optional)"
          name="blood_group"
          options={BLOOD_GROUPS.map(g => ({ value: g, label: g }))}
          placeholder="Select blood group"
        />

        <div className="pt-2">
          <Button type="submit" fullWidth size="lg" loading={isPending}>
            Submit Profile
          </Button>
        </div>

        <p className="text-xs text-center text-gray-400 mt-4">
          Your account will be activated after Ameer approval.
        </p>
      </form>
    </div>
  )
}
