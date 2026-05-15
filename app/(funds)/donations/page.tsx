import Link from 'next/link'
import { getDonations } from '@/modules/funds/actions'
import { getCurrentMember } from '@/modules/auth/actions'
import { TopBar } from '@/components/shared/TopBar'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/Misc'
import { hasPermission } from '@/lib/auth/roles'
import { formatPKR, formatDate } from '@/lib/utils'

export default async function DonationsPage() {
  const member = await getCurrentMember()
  if (!member || !hasPermission(member.role, 'funds:read_all')) {
    return (
      <div className="page-content px-4 flex items-center justify-center">
        <EmptyState title="Access Restricted" description="Only Finance Secretary and Ameer can view donations." icon={<span className="text-5xl">🔒</span>} />
      </div>
    )
  }

  const donations = await getDonations()
  const totalToday = donations
    .filter(d => new Date(d.donated_at).toDateString() === new Date().toDateString())
    .reduce((s, d) => s + d.amount_pkr, 0)

  return (
    <div className="page-content px-4 pb-6">
      <TopBar title="Donations" backHref="/" actions={
        <Link href="/donations/new"><Button size="sm">+ Add</Button></Link>
      } />
      <div className="pt-2 pb-4">
        <div className="bg-brand-dark rounded-2xl px-5 py-4 mb-4">
          <p className="text-brand-muted text-xs mb-1">Today's Collections</p>
          <p className="text-brand-green text-2xl font-bold">{formatPKR(totalToday)}</p>
          <p className="text-brand-muted text-xs mt-1">{donations.length} total donations</p>
        </div>
      </div>

      {donations.length === 0 ? (
        <EmptyState title="No donations yet" description="Recorded donations will appear here." icon={<span className="text-5xl">💰</span>} />
      ) : (
        <div className="space-y-2">
          {donations.map(d => (
            <Card key={d.id} padded={false} className="px-4 py-3">
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-gray-900">{formatPKR(d.amount_pkr)}</p>
                    <span className="text-xs px-1.5 py-0.5 bg-gray-100 rounded text-gray-500">{d.channel.replace('_', ' ')}</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">{d.donor_name ?? 'Anonymous'}</p>
                  {(d as any).campaigns && (
                    <p className="text-xs text-brand-green/70 mt-0.5">{(d as any).campaigns.title_en}</p>
                  )}
                </div>
                <div className="text-right flex-shrink-0 ml-2">
                  <p className="text-xs font-mono text-gray-400">{d.receipt_number}</p>
                  <p className="text-xs text-gray-300 mt-0.5">{formatDate(d.donated_at)}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
