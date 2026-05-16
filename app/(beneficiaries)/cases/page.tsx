import Link from 'next/link'
import { getCases } from '@/modules/beneficiaries/actions'
import { getCurrentMember } from '@/modules/auth/actions'
import { TopBar } from '@/components/shared/TopBar'
import { Card } from '@/components/ui/Card'
import { Badge, StatusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/Misc'
import { hasPermission } from '@/lib/auth/roles'
import { formatDate } from '@/lib/utils'
import { getRegionScope } from '@/lib/auth/region-scope'
import { RegionScopeBanner } from '@/components/shared/RegionScopeBanner'

const CATEGORY_CONFIG: Record<string, { label: string; color: string; icon: string }> = {
  widow: { label: 'Widow', color: 'bg-pink-100 text-pink-700', icon: '🤲' },
  orphan: { label: 'Orphan', color: 'bg-blue-100 text-blue-700', icon: '👦' },
  sick: { label: 'Sick', color: 'bg-red-100 text-red-700', icon: '🏥' },
  laborer: { label: 'Laborer', color: 'bg-amber-100 text-amber-700', icon: '👷' },
  religious_worker: { label: 'Religious Worker', color: 'bg-purple-100 text-purple-700', icon: '🕌' },
  other: { label: 'Other', color: 'bg-gray-100 text-gray-600', icon: '📋' },
}

export default async function CasesPage() {
  const member = await getCurrentMember()

  if (!member || !hasPermission(member.role, 'cases:read')) {
    return (
      <div className="page-content px-4 flex items-center justify-center">
        <EmptyState
          title="Access Restricted"
          description="Beneficiary case information is private. Contact your regional Naib for details."
          icon={<span className="text-5xl">🔒</span>}
        />
      </div>
    )
  }

  const regionScope = getRegionScope(member)
  const cases = await getCases()
  const active = cases.filter(c => c.status === 'active')
  const completed = cases.filter(c => c.status === 'completed')
  const canWrite = hasPermission(member.role, 'cases:write')

  return (
    <div className="page-content px-4 pb-6">
      <TopBar title="Beneficiary Cases" backHref="/" actions={
        canWrite ? <Link href="/cases/new"><Button size="sm">+ New</Button></Link> : undefined
      } />

      <RegionScopeBanner scope={regionScope} />

      {/* Privacy notice */}
      <div className="mt-2 mb-4 px-3 py-2 bg-amber-50 border border-amber-100 rounded-xl">
        <p className="text-xs text-amber-700">
          🔒 <strong>Dignity First:</strong> Case details are private. External sharing is never permitted — عزتِ نفس
        </p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-2 mb-5">
        {[
          { label: 'Active', value: active.length, color: 'text-green-600' },
          { label: 'Completed', value: completed.length, color: 'text-blue-600' },
          { label: 'Total', value: cases.length, color: 'text-gray-700' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-100 p-3 text-center">
            <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-gray-400">{s.label}</p>
          </div>
        ))}
      </div>

      {cases.length === 0 ? (
        <EmptyState title="No cases yet" description="Registered cases will appear here." icon={<span className="text-5xl">❤️</span>} />
      ) : (
        <div className="space-y-2">
          {cases.map(c => {
            const cat = CATEGORY_CONFIG[c.category] ?? CATEGORY_CONFIG.other
            return (
              <Link key={c.id} href={`/cases/${c.id}`}>
                <Card padded={false} className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{cat.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="font-mono text-xs font-medium text-gray-700">{c.case_code}</p>
                        <Badge label={cat.label} color={cat.color} />
                      </div>
                      <p className="text-xs text-gray-400">
                        {(c as any).regions?.name_en ?? 'Unknown region'} · {formatDate(c.created_at)}
                      </p>
                    </div>
                    <StatusBadge status={c.status} />
                  </div>
                </Card>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
