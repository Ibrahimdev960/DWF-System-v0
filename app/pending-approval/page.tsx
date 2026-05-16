import { signOut } from '@/modules/auth/actions'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { AuthBranding } from '@/components/auth/AuthBranding'

export default function PendingApprovalPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col px-4 pt-8 pb-10">
      <AuthBranding className="mb-5" />

      <Card className="px-6 py-8 text-center" padded={false}>
        <h2 className="text-xl font-semibold text-gray-900 mb-1">Pending Approval</h2>
        <p className="text-sm text-gray-500 mb-1">منظوری زیر التواء</p>
        <p className="text-sm text-gray-600 mt-4 max-w-xs mx-auto">
          Your account is pending approval by the Ameer. You will be able to access the system once approved.
        </p>
        <p className="text-xs text-gray-400 mt-3 max-w-xs mx-auto" dir="rtl">
          آپ کا اکاؤنٹ امیر کی منظوری کے انتظار میں ہے۔
        </p>

        <div className="mt-8">
          <form action={signOut}>
            <Button type="submit" variant="outline" size="md" fullWidth>
              Sign Out
            </Button>
          </form>
        </div>

        <p className="text-xs text-brand-green font-medium mt-8">بفیضان نظر بابا دلدار</p>
      </Card>
    </div>
  )
}
