import { notFound } from 'next/navigation'
import { createServerClient } from '@/lib/supabase/server'
import { getCurrentMember } from '@/modules/auth/actions'
import { TopBar } from '@/components/shared/TopBar'
import { Card } from '@/components/ui/Card'
import { RoleBadge } from '@/components/ui/Badge'
import { formatDate } from '@/lib/utils'

export default async function MemberDetailPage(props: PageProps<'/members/[id]'>) {
  const { id } = await props.params

  const supabase = await createServerClient()
  const [currentMember, { data: profileMember }] = await Promise.all([
    getCurrentMember(),
    supabase.from('members').select('*, regions(name_en, name_ur)').eq('id', id).single(),
  ])

  if (!profileMember || !currentMember) notFound()

  const isOwnProfile = currentMember.id === id

  return (
    <div className="page-content px-4 pb-8">
      <TopBar title="Member Profile" backHref="/members" />

      <div className="pt-4 flex flex-col items-center mb-6">
        <div className="w-20 h-20 rounded-full bg-brand-dark flex items-center justify-center text-white text-3xl font-bold mb-3 shadow-lg">
          {(profileMember.full_name_en ?? 'M').charAt(0)}
        </div>
        <h1 className="text-xl font-bold text-gray-900">{profileMember.full_name_en ?? 'Unnamed'}</h1>
        {profileMember.full_name_ur && (
          <p className="text-sm text-gray-500 mt-0.5" dir="rtl">{profileMember.full_name_ur}</p>
        )}
        <div className="mt-2">
          <RoleBadge role={profileMember.role} />
        </div>
        <p className="text-xs text-gray-400 mt-2">{profileMember.phone}</p>
      </div>

      <Card className="mb-4">
        <div className="space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Region</span>
            <span className="font-medium">{(profileMember as any).regions?.name_en ?? '—'}</span>
          </div>
          {profileMember.blood_group && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Blood Group</span>
              <span className="font-bold text-red-500">{profileMember.blood_group}</span>
            </div>
          )}
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Member Since</span>
            <span className="font-medium">{formatDate(profileMember.created_at)}</span>
          </div>
          {isOwnProfile && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Phone</span>
              <span className="font-medium">{profileMember.phone}</span>
            </div>
          )}
        </div>
      </Card>
      <div className="text-center text-xs text-gray-400 mt-6">بفیضان نظر بابا دلدار</div>
    </div>
  )
}
