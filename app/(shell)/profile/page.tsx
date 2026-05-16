import { redirect } from 'next/navigation'
import { getCurrentMember } from '@/modules/auth/actions'
import { getAuthUser } from '@/lib/supabase/cached-auth'
import { signOut } from '@/modules/auth/actions'
import { ChangePasswordForm } from '@/components/profile/ChangePasswordForm'
import { Card } from '@/components/ui/Card'
import { RoleBadge } from '@/components/ui/Badge'
import { MemberAvatar } from '@/components/ui/MemberAvatar'
import { Button } from '@/components/ui/Button'
import { formatDate } from '@/lib/utils'
import Link from 'next/link'
import { getRegionScope } from '@/lib/auth/region-scope'
import { hasPermission } from '@/lib/auth/roles'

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
      <div className="pt-3 pb-6 flex flex-col items-center">
        <MemberAvatar name={member.full_name_en} size="xl" className="mb-3" />
        <h1 className="text-xl font-bold text-gray-900">{member.full_name_en ?? 'Member'}</h1>
        {member.full_name_ur && (
          <p className="text-sm text-gray-500 mt-0.5" dir="rtl">{member.full_name_ur}</p>
        )}
        <div className="mt-2">
          <RoleBadge role={member.role} />
        </div>
        <p className="text-xs text-gray-400 mt-2">{member.phone}</p>
      </div>

      <div className="mb-4">
        <h2 className="text-sm font-semibold text-gray-700 mb-3">Quick Links</h2>
        <div className="grid grid-cols-3 gap-2">
          <Link href="/notifications">
            <Card className="text-center py-4 px-1">
              <div className="text-xl mb-1">🔔</div>
              <p className="text-xs font-medium text-gray-700 leading-tight">Notifications</p>
            </Card>
          </Link>
          {hasPermission(member.role, 'members:read') ? (
            <Link href="/members">
              <Card className="text-center py-4 px-1">
                <div className="text-xl mb-1">👥</div>
                <p className="text-xs font-medium text-gray-700 leading-tight">Members</p>
              </Card>
            </Link>
          ) : (
            <div aria-hidden />
          )}
          <Link href="/blood-donors">
            <Card className="text-center py-4 px-1">
              <div className="text-xl mb-1">🩸</div>
              <p className="text-xs font-medium text-gray-700 leading-tight">Blood Donors</p>
            </Card>
          </Link>
        </div>
        {(regionScope.dashboardPath || isAmeer) && (
          <div className="grid grid-cols-2 gap-2 mt-2">
            {regionScope.dashboardPath && (
              <Link href={regionScope.dashboardPath}>
                <Card className="text-center py-4 px-1">
                  <div className="text-xl mb-1">📍</div>
                  <p className="text-xs font-medium text-gray-700 leading-tight">My Region</p>
                </Card>
              </Link>
            )}
            {isAmeer && (
              <Link href="/admin/users">
                <Card className="text-center py-4 px-1">
                  <div className="text-xl mb-1">⚙️</div>
                  <p className="text-xs font-medium text-gray-700 leading-tight">Admin Panel</p>
                </Card>
              </Link>
            )}
          </div>
        )}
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

      {/* DWF info */}
      <div className="rounded-2xl bg-brand-green/10 border border-brand-green/20 px-5 py-4 mb-6 text-center">
        <p className="text-brand-green text-xs font-medium tracking-wider mb-1">DILDAR WELFARE FOUNDATION</p>
        <p className="text-gray-500 text-[11px]">بفیضان نظر بابا دلدار</p>
        <p className="text-gray-400 text-[10px] mt-1">ہاتھوں میں ہاتھ ہو DWF کا ساتھ دو</p>
      </div>

      <form action={signOut}>
        <Button type="submit" variant="outline" fullWidth size="lg">
          Sign Out
        </Button>
      </form>
    </div>
  )
}
