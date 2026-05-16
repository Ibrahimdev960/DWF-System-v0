import { redirect } from 'next/navigation'
import { getCurrentMember } from '@/modules/auth/actions'
import { getAuthUser } from '@/lib/supabase/cached-auth'
import { signOut } from '@/modules/auth/actions'
import { ChangePasswordForm } from '@/components/profile/ChangePasswordForm'
import { TopBar } from '@/components/shared/TopBar'
import { Card } from '@/components/ui/Card'
import { RoleBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { formatDate } from '@/lib/utils'
import Link from 'next/link'
import { getRegionScope } from '@/lib/auth/region-scope'

export default async function ProfilePage() {
  const [member, authUser] = await Promise.all([getCurrentMember(), getAuthUser()])
  if (!member) redirect('/login')

  const username =
    (authUser?.user_metadata?.username as string | undefined) ??
    authUser?.email?.replace(/@dwf\.local$/, '') ??
    ''

  const isAmeer = member.role === 'ameer'
  const regionScope = getRegionScope(member)

  return (
    <div className="page-content px-4 pb-8">
      <div className="pt-5 pb-6 flex flex-col items-center">
        <div className="w-20 h-20 rounded-full bg-brand-dark flex items-center justify-center text-white text-3xl font-bold mb-3 shadow-lg">
          {(member.full_name_en ?? 'M').charAt(0)}
        </div>
        <h1 className="text-xl font-bold text-gray-900">{member.full_name_en ?? 'Member'}</h1>
        {member.full_name_ur && (
          <p className="text-sm text-gray-500 mt-0.5" dir="rtl">{member.full_name_ur}</p>
        )}
        <div className="mt-2">
          <RoleBadge role={member.role} />
        </div>
        <p className="text-xs text-gray-400 mt-2">{member.phone}</p>
      </div>

      <Card className="mb-4">
        <h2 className="text-sm font-semibold text-gray-700 mb-3">Account Details</h2>
        <div className="space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Region</span>
            <span className="font-medium">{(member as any).regions?.name_en ?? 'Not set'}</span>
          </div>
          {member.blood_group && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Blood Group</span>
              <span className="font-bold text-red-500">{member.blood_group}</span>
            </div>
          )}
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Member Since</span>
            <span className="font-medium">{formatDate(member.created_at)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Status</span>
            <span className="text-green-600 font-medium">✓ Approved</span>
          </div>
        </div>
      </Card>

      {username && (
        <Card className="mb-4">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">Change Password</h2>
          <ChangePasswordForm username={username} />
        </Card>
      )}

      {/* Quick links */}
      <Card className="mb-4">
        <h2 className="text-sm font-semibold text-gray-700 mb-3">Quick Links</h2>
        <div className="space-y-2">
          {regionScope.dashboardPath && (
            <Link
              href={regionScope.dashboardPath}
              className="flex items-center justify-between py-2 text-sm text-red-700 hover:text-red-900 transition-colors"
            >
              <span>My Region Dashboard</span>
              <svg className="w-4 h-4 text-gray-300" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          )}
          <Link href="/notifications" className="flex items-center justify-between py-2 text-sm text-gray-700 hover:text-brand-green transition-colors">
            <span>Notifications</span>
            <svg className="w-4 h-4 text-gray-300" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </Link>
          <Link href="/members/tasks" className="flex items-center justify-between py-2 text-sm text-gray-700 hover:text-brand-green transition-colors">
            <span>My Tasks</span>
            <svg className="w-4 h-4 text-gray-300" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </Link>
          <Link href="/blood-donors" className="flex items-center justify-between py-2 text-sm text-gray-700 hover:text-brand-green transition-colors">
            <span>Blood Donors</span>
            <svg className="w-4 h-4 text-gray-300" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </Link>
          {isAmeer && (
            <Link href="/admin/users" className="flex items-center justify-between py-2 text-sm text-purple-700 hover:text-purple-900 transition-colors">
              <span>Admin Panel</span>
              <svg className="w-4 h-4 text-gray-300" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          )}
        </div>
      </Card>

      {/* DWF info */}
      <div className="bg-brand-dark rounded-2xl px-5 py-4 mb-6 text-center">
        <p className="text-brand-green text-xs font-medium tracking-wider mb-1">DILDAR WELFARE FOUNDATION</p>
        <p className="text-white/60 text-[11px]">بفیضان نظر بابا دلدار</p>
        <p className="text-white/40 text-[10px] mt-1">ہاتھوں میں ہاتھ ہو DWF کا ساتھ دو</p>
      </div>

      <form action={signOut}>
        <Button type="submit" variant="outline" fullWidth size="lg">
          Sign Out
        </Button>
      </form>
    </div>
  )
}
