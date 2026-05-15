import { signOut } from '@/modules/auth/actions'
import { Button } from '@/components/ui/Button'

export default function PendingApprovalPage() {
  return (
    <div className="min-h-screen bg-brand-dark flex flex-col items-center justify-center px-6 text-center">
      <div className="w-20 h-20 rounded-full bg-brand-green/10 flex items-center justify-center mb-6">
        <svg className="w-10 h-10 text-brand-green" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6l4 2m6-2a10 10 0 11-20 0 10 10 0 0120 0z" />
        </svg>
      </div>
      <h1 className="text-2xl font-bold text-white mb-2">Pending Approval</h1>
      <p className="text-brand-muted text-sm mb-1">منظوری زیر التواء</p>
      <p className="text-brand-light text-sm mt-4 max-w-xs">
        Your account is pending approval by the Ameer. You will be able to access the system once approved.
      </p>
      <p className="text-brand-muted text-xs mt-3">
        آپ کا اکاؤنٹ امیر کی منظوری کے انتظار میں ہے۔
      </p>

      <div className="mt-10">
        <form action={signOut}>
          <Button type="submit" variant="outline" size="md">
            Sign Out
          </Button>
        </form>
      </div>

      <p className="text-brand-green/50 text-xs mt-16">بفیضان نظر بابا دلدار</p>
    </div>
  )
}
