import { getBloodDonors } from '@/modules/health/actions'
import { getCurrentMember } from '@/modules/auth/actions'
import { TopBar } from '@/components/shared/TopBar'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/Misc'
import { Button } from '@/components/ui/Button'
import { BLOOD_GROUPS } from '@/lib/utils'
import Link from 'next/link'

export default async function BloodDonorsPage() {
  const [member, donors] = await Promise.all([
    getCurrentMember(),
    getBloodDonors(),
  ])

  const byGroup = BLOOD_GROUPS.reduce((acc, g) => {
    acc[g] = donors.filter(d => d.blood_group === g && d.is_available)
    return acc
  }, {} as Record<string, typeof donors>)

  return (
    <div className="page-content px-4 pb-6">
      <TopBar
        title="Blood Donors"
        backHref="/"
        actions={
          <Link href="/blood-donors/register">
            <Button size="sm">+ Register</Button>
          </Link>
        }
      />

      <div className="pt-2 pb-4">
        <div className="bg-red-50 border border-red-100 rounded-2xl px-4 py-3 mb-4">
          <p className="text-sm font-semibold text-red-700 mb-0.5">
            🩸 {donors.filter(d => d.is_available).length} donors available
          </p>
          <p className="text-xs text-red-500">
            Across {[...new Set(donors.map(d => d.region_id))].length} regions
          </p>
        </div>

        {/* Blood group grid */}
        <div className="grid grid-cols-4 gap-2 mb-5">
          {BLOOD_GROUPS.map(g => (
            <div
              key={g}
              className="bg-white border border-gray-100 rounded-xl p-2.5 text-center shadow-sm"
            >
              <p className="text-base font-bold text-red-500">{g}</p>
              <p className="text-xs text-gray-400 mt-0.5">
                {byGroup[g]?.length ?? 0}
              </p>
            </div>
          ))}
        </div>
      </div>

      {donors.length === 0 ? (
        <EmptyState
          title="No donors registered"
          description="Be the first to register as a blood donor."
          icon={<span className="text-5xl">🩸</span>}
          action={
            <Link href="/blood-donors/register">
              <Button>Register Now</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-2">
          {donors.map(d => (
            <Card key={d.id} padded={false} className="px-4 py-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-red-50 border border-red-100 flex items-center justify-center flex-shrink-0">
                  <span className="text-sm font-bold text-red-500">{d.blood_group}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900">{d.full_name}</p>
                  <p className="text-xs text-gray-400">
                    {(d as any).regions?.name_en ?? 'Unknown'} · {d.phone}
                  </p>
                  {d.last_donated && (
                    <p className="text-xs text-gray-300 mt-0.5">
                      Last donated: {new Date(d.last_donated).toLocaleDateString('en-PK')}
                    </p>
                  )}
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                  d.is_available
                    ? 'bg-green-100 text-green-700'
                    : 'bg-gray-100 text-gray-500'
                }`}>
                  {d.is_available ? 'Available' : 'Unavailable'}
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
