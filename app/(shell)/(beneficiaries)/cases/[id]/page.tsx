import { notFound } from 'next/navigation'
import { getCaseById } from '@/modules/beneficiaries/actions'
import { getCurrentMember } from '@/modules/auth/actions'
import { getAssignableMembers } from '@/modules/members/actions'
import { assertRegionAccess, getRegionScope } from '@/lib/auth/region-scope'
import { CaseManagementActions } from '@/components/cases/CaseManagementActions'
import { TopBar } from '@/components/shared/TopBar'
import { Card } from '@/components/ui/Card'
import { Badge, StatusBadge } from '@/components/ui/Badge'
import { hasPermission, canSeeBeneficiaryNames } from '@/lib/auth/roles'
import { formatPKR, formatDate } from '@/lib/utils'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'

const CATEGORY_CONFIG: Record<string, { label: string; color: string; icon: string }> = {
  widow: { label: 'Widow — بیوہ', color: 'bg-pink-100 text-pink-700', icon: '🤲' },
  orphan: { label: 'Orphan — یتیم', color: 'bg-blue-100 text-blue-700', icon: '👦' },
  sick: { label: 'Sick — بیمار', color: 'bg-red-100 text-red-700', icon: '🏥' },
  laborer: { label: 'Laborer — مزدور', color: 'bg-amber-100 text-amber-700', icon: '👷' },
  religious_worker: { label: 'Religious Worker', color: 'bg-purple-100 text-purple-700', icon: '🕌' },
  other: { label: 'Other', color: 'bg-gray-100 text-gray-600', icon: '📋' },
}

export default async function CaseDetailPage(props: PageProps<'/cases/[id]'>) {
  const { id } = await props.params

  const [member, caseData, assignableMembers] = await Promise.all([
    getCurrentMember(),
    getCaseById(id).catch(() => null),
    getAssignableMembers().catch(() => []),
  ])

  if (!caseData || !member || !hasPermission(member.role, 'cases:read')) {
    notFound()
  }

  const showDescription = canSeeBeneficiaryNames(member.role)
  const canLog = hasPermission(member.role, 'distributions:log')
  const cat = CATEGORY_CONFIG[caseData.category] ?? CATEGORY_CONFIG.other
  const distributions = (caseData as any).distributions ?? []
  const regionScope = getRegionScope(member)
  const canAssign =
    member.role === 'ameer' ||
    (member.role === 'regional_naib' && assertRegionAccess(regionScope, caseData.region_id))
  const canUpdateStatus =
    canAssign || (member.role === 'field_coordinator' && caseData.assigned_to === member.id)

  return (
    <div className="page-content px-4 pb-8">
      <TopBar title={caseData.case_code} backHref="/cases" />

      <div className="pt-2">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-2xl">{cat.icon}</span>
          <Badge label={cat.label} color={cat.color} />
          <StatusBadge status={caseData.status} />
        </div>

        <Card className="mb-4">
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Case Code</span>
              <span className="font-mono font-semibold text-brand-green">{caseData.case_code}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Region</span>
              <span className="font-medium">{(caseData as any).regions?.name_en ?? '—'}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Registered</span>
              <span className="font-medium">{formatDate(caseData.created_at)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Assigned To</span>
              <span className="font-medium">{(caseData as any).members?.full_name_en ?? 'Unassigned'}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Total Distributed</span>
              <span className="font-bold text-brand-green">
                {formatPKR(distributions.reduce((s: number, d: any) => s + d.amount_pkr, 0))}
              </span>
            </div>
          </div>
        </Card>

        {(canAssign || canUpdateStatus) && (
          <CaseManagementActions
            caseId={id}
            currentStatus={caseData.status as 'active' | 'completed' | 'closed'}
            assignedTo={caseData.assigned_to}
            assignableMembers={assignableMembers}
            canAssign={canAssign}
            canUpdateStatus={canUpdateStatus}
          />
        )}

        {showDescription && caseData.description && (
          <Card className="mb-4">
            <h3 className="text-xs text-gray-400 uppercase tracking-wide mb-2">Private Description</h3>
            <p className="text-sm text-gray-700 leading-relaxed" dir="rtl">{caseData.description}</p>
          </Card>
        )}

        {!showDescription && (
          <div className="mb-4 px-3 py-2 bg-amber-50 border border-amber-100 rounded-xl">
            <p className="text-xs text-amber-700">🔒 Full case details visible to Field Coordinators only</p>
          </div>
        )}

        {/* Distributions */}
        {distributions.length > 0 && (
          <div className="mb-4">
            <h2 className="font-semibold text-gray-900 mb-3">Distribution History</h2>
            <div className="space-y-2">
              {distributions.map((d: any) => (
                <Card key={d.id} padded={false} className="px-4 py-3">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-sm font-bold text-gray-900">{formatPKR(d.amount_pkr)}</p>
                      <p className="text-xs text-gray-400">{formatDate(d.distributed_at)}</p>
                      {d.notes && <p className="text-xs text-gray-500 mt-0.5">{d.notes}</p>}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {canLog && caseData.status === 'active' && (
          <Link href={`/distributions?case=${id}`}>
            <Button fullWidth size="lg">Log Distribution</Button>
          </Link>
        )}
      </div>
    </div>
  )
}
