'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { formatPKR, formatDate } from '@/lib/utils'
import { generateDistributionSlipPDF, type DistributionSlipData } from '@/lib/utils/receipt'

export type DistributionEntryData = {
  id: string
  reference: string
  beneficiary: string
  amountPkr: number
  regionName: string | null
  regionNameUr: string | null
  campaignTitle: string
  campaignTitleUr: string | null
  distributedAt: string
  notes: string | null
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      className={`w-5 h-5 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      viewBox="0 0 24 24"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  )
}

export function DistributionEntryCard({ entry }: { entry: DistributionEntryData }) {
  const [open, setOpen] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const [error, setError] = useState('')

  const slip: DistributionSlipData = {
    reference: entry.reference,
    beneficiary: entry.beneficiary,
    amountPkr: entry.amountPkr,
    region: entry.regionName ?? '—',
    campaignTitle: entry.campaignTitleUr ?? entry.campaignTitle,
    distributedAt: entry.distributedAt,
    notes: entry.notes,
  }

  const downloadPdf = async (e: React.MouseEvent) => {
    e.stopPropagation()
    setDownloading(true)
    setError('')
    try {
      await generateDistributionSlipPDF(slip)
    } catch {
      setError('Could not generate PDF. Please try again.')
    } finally {
      setDownloading(false)
    }
  }

  return (
    <Card padded={false} className="overflow-hidden border-l-4 border-l-amber-500/60">
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        className="w-full px-4 py-3 text-left active:bg-amber-50/50 transition-colors"
        aria-expanded={open}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="text-sm font-bold text-gray-900">{formatPKR(entry.amountPkr)}</p>
              <span className="text-xs px-2 py-0.5 bg-amber-50 text-amber-800 rounded-full font-medium">
                distribution
              </span>
            </div>
            <p className="text-sm text-gray-800 mt-0.5 leading-snug line-clamp-1" dir="rtl">
              {entry.beneficiary}
            </p>
          </div>
          <div className="flex items-start gap-1 flex-shrink-0">
            <p className="text-xs text-gray-400">{formatDate(entry.distributedAt)}</p>
            <Chevron open={open} />
          </div>
        </div>
      </button>

      {open && (
        <div className="px-4 pb-4 pt-0 border-t border-amber-100">
          <dl className="space-y-2.5 text-sm py-3">
            <Row label="Reference" value={entry.reference} mono />
            <Row label="Beneficiary" value={entry.beneficiary} rtl />
            <Row label="Amount" value={formatPKR(entry.amountPkr)} bold />
            <Row label="Campaign" value={entry.campaignTitleUr ?? entry.campaignTitle} rtl />
            {(entry.regionNameUr ?? entry.regionName) && (
              <Row label="Region" value={entry.regionNameUr ?? entry.regionName!} rtl />
            )}
            <Row label="Date" value={formatDate(entry.distributedAt)} />
            {entry.notes && <Row label="Notes" value={entry.notes} rtl />}
          </dl>

          {error && <p className="text-xs text-amber-600 mb-2">{error}</p>}

          <Button fullWidth size="md" loading={downloading} onClick={downloadPdf}>
            {downloading ? 'Generating PDF…' : 'Download PDF Record'}
          </Button>
        </div>
      )}
    </Card>
  )
}

function Row({
  label,
  value,
  mono,
  bold,
  rtl,
}: {
  label: string
  value: string
  mono?: boolean
  bold?: boolean
  rtl?: boolean
}) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-gray-500 flex-shrink-0">{label}</dt>
      <dd
        className={`text-right ${mono ? 'font-mono text-xs' : ''} ${bold ? 'font-bold' : 'text-gray-800'}`}
        dir={rtl ? 'rtl' : undefined}
      >
        {value}
      </dd>
    </div>
  )
}
