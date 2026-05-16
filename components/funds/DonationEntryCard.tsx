'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { formatPKR, formatDate } from '@/lib/utils'
import { formatChannelLabel, getChannelStyle } from '@/lib/utils/channel'
import { generateReceiptPDF, type ReceiptData } from '@/lib/utils/receipt'

export type DonationEntryData = {
  id: string
  receiptNumber: string
  amountPkr: number
  channel: string
  donorName: string | null
  donorPhone: string | null
  notes: string | null
  donatedAt: string
  campaignTitle: string
  campaignTitleUr: string | null
  regionName: string | null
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

export function DonationEntryCard({ entry }: { entry: DonationEntryData }) {
  const [open, setOpen] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const [error, setError] = useState('')
  const style = getChannelStyle(entry.channel)

  const receipt: ReceiptData = {
    receiptNumber: entry.receiptNumber,
    donorName: entry.donorName,
    amountPkr: entry.amountPkr,
    channel: entry.channel,
    campaignTitle: entry.campaignTitle,
    campaignTitleUr: entry.campaignTitleUr,
    region: entry.regionName ?? 'All Regions',
    donatedAt: entry.donatedAt,
  }

  const downloadPdf = async (e: React.MouseEvent) => {
    e.stopPropagation()
    setDownloading(true)
    setError('')
    try {
      await generateReceiptPDF(receipt)
    } catch {
      setError('Could not generate PDF. Please try again.')
    } finally {
      setDownloading(false)
    }
  }

  return (
    <Card padded={false} className="overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        className="w-full px-4 py-3 text-left active:bg-gray-50 transition-colors"
        aria-expanded={open}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="text-sm font-bold text-gray-900">{formatPKR(entry.amountPkr)}</p>
              <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium ${style.badge}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
                {formatChannelLabel(entry.channel)}
              </span>
            </div>
            <p className="text-sm text-gray-800 mt-0.5 leading-snug line-clamp-1">
              {entry.donorName ?? 'Anonymous'}
            </p>
          </div>
          <div className="flex items-start gap-1 flex-shrink-0">
            <div className="text-right">
              <p className="text-xs font-mono text-gray-500">{entry.receiptNumber}</p>
              <p className="text-xs text-gray-400 mt-0.5">{formatDate(entry.donatedAt)}</p>
            </div>
            <Chevron open={open} />
          </div>
        </div>
      </button>

      {open && (
        <div className="px-4 pb-4 pt-0 border-t border-gray-100">
          <dl className="space-y-2.5 text-sm py-3">
            <DetailRow label="Receipt" value={entry.receiptNumber} mono />
            <DetailRow label="Donor" value={entry.donorName ?? 'Anonymous'} rtl />
            {entry.donorPhone && <DetailRow label="Phone" value={entry.donorPhone} />}
            <DetailRow label="Amount" value={formatPKR(entry.amountPkr)} bold />
            <DetailRow label="Channel" value={formatChannelLabel(entry.channel)} />
            <DetailRow label="Campaign" value={entry.campaignTitleUr ?? entry.campaignTitle} rtl />
            {entry.campaignTitleUr && entry.campaignTitleUr !== entry.campaignTitle && (
              <DetailRow label="Campaign (EN)" value={entry.campaignTitle} muted />
            )}
            {entry.regionName && <DetailRow label="Region" value={entry.regionName} />}
            <DetailRow label="Date" value={formatDate(entry.donatedAt)} />
            {entry.notes && <DetailRow label="Notes" value={entry.notes} rtl />}
          </dl>

          {error && <p className="text-xs text-amber-600 mb-2">{error}</p>}

          <Button fullWidth size="md" loading={downloading} onClick={downloadPdf}>
            {downloading ? 'Generating PDF…' : 'Download PDF Receipt'}
          </Button>
        </div>
      )}
    </Card>
  )
}

function DetailRow({
  label,
  value,
  mono,
  bold,
  muted,
  rtl,
}: {
  label: string
  value: string
  mono?: boolean
  bold?: boolean
  muted?: boolean
  rtl?: boolean
}) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-gray-500 flex-shrink-0">{label}</dt>
      <dd
        className={`text-right ${mono ? 'font-mono text-xs' : ''} ${bold ? 'font-bold text-gray-900' : ''} ${muted ? 'text-gray-400 text-xs' : 'text-gray-800'}`}
        dir={rtl ? 'rtl' : undefined}
      >
        {value}
      </dd>
    </div>
  )
}
