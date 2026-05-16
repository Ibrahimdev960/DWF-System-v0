'use client'
import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { TopBar } from '@/components/shared/TopBar'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import { ErrorMessage } from '@/components/ui/Misc'
import { registerBloodDonor } from '@/modules/health/actions'
import { BLOOD_GROUPS } from '@/lib/utils'

const REGIONS = [
  { value: '', label: 'Select region' },
  { value: '11111111-1111-1111-1111-111111111111', label: 'Rawalpindi' },
  { value: '22222222-2222-2222-2222-222222222222', label: 'Mansehra' },
  { value: '33333333-3333-3333-3333-333333333333', label: 'Karachi' },
  { value: '44444444-4444-4444-4444-444444444444', label: 'Desal' },
  { value: '55555555-5555-5555-5555-555555555555', label: 'Abbottabad' },
]

export default function RegisterBloodDonorPage() {
  const router = useRouter()
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [isPending, startTransition] = useTransition()

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    startTransition(async () => {
      try {
        const fd = new FormData(e.currentTarget)
        fd.set('is_available', 'true')
        await registerBloodDonor(fd)
        setSuccess(true)
      } catch (err: any) {
        setError(err.message)
      }
    })
  }

  if (success) {
    return (
      <div className="page-content px-4 flex flex-col items-center justify-center min-h-[80vh]">
        <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mb-4">
          <span className="text-3xl">🩸</span>
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-1">Registered!</h2>
        <p className="text-sm text-gray-500 mb-6 text-center">
          جزاکم اللہ خیرا — You may save lives with your donation.
        </p>
        <Button fullWidth size="lg" onClick={() => router.push('/blood-donors')}>
          View All Donors
        </Button>
      </div>
    )
  }

  return (
    <div className="page-content px-4 pb-8">
      <TopBar title="Register as Donor" backHref="/blood-donors" />
      <div className="pt-4">
        <p className="text-sm text-gray-500 mb-5">
          Register to help save lives in your community.
        </p>
        {error && <div className="mb-4"><ErrorMessage message={error} /></div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Full Name"
            name="full_name"
            placeholder="Your full name"
            required
          />
          <Select
            label="Blood Group"
            name="blood_group"
            placeholder="Select blood group"
            options={BLOOD_GROUPS.map(g => ({ value: g, label: g }))}
            required
          />
          <Input
            label="Phone Number"
            name="phone"
            type="tel"
            placeholder="03XX XXXXXXX"
            required
          />
          <Select
            label="Your Region"
            name="region_id"
            options={REGIONS}
          />
          <Input
            label="Last Donated (Optional)"
            name="last_donated"
            type="date"
            hint="Leave blank if never donated before"
          />
          <Button type="submit" fullWidth size="lg" loading={isPending}>
            Register as Blood Donor
          </Button>
        </form>
      </div>
    </div>
  )
}
