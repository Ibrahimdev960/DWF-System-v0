'use client'

import { useState } from 'react'
import { apiGet } from '@/lib/react-query/fetch'
import type { DonationListRow } from '@/lib/data/donations.types'
import { downloadCampaignDonationsPdf } from '@/lib/funds/campaign-donations-export'

type ExportPayload = {
  campaignId: string
  title: string
  titleUr: string | null
  subtotal: number
  count: number
  donations: DonationListRow[]
}

type CampaignDonationsDownloadProps = {
  campaignId: string
  campaignTitle: string
  loadedCount: number
}

function DownloadIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5m0 0l5-5m-5 5V4"
      />
    </svg>
  )
}

export function CampaignDonationsDownload({
  campaignId,
  campaignTitle,
  loadedCount,
}: CampaignDonationsDownloadProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState<'csv' | 'pdf' | null>(null)
  const [error, setError] = useState('')

  const runExport = async (format: 'csv' | 'pdf') => {
    setLoading(format)
    setError('')
    setOpen(false)
    try {
      if (format === 'csv') {
        const url = `/api/donations/export?campaignId=${encodeURIComponent(campaignId)}&format=csv`
        const link = document.createElement('a')
        link.href = url
        link.style.display = 'none'
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        return
      }

      const data = await apiGet<ExportPayload>(
        `/api/donations/export?campaignId=${encodeURIComponent(campaignId)}`
      )
      if (!data.donations.length) {
        setError('No entries to export.')
        return
      }
      await downloadCampaignDonationsPdf(
        data.donations,
        data.title,
        data.titleUr,
        data.subtotal
      )
    } catch {
      setError('Download failed. Check free disk space and try again.')
    } finally {
      setLoading(null)
    }
  }

  const busy = loading !== null

  return (
    <div className="relative flex-shrink-0">
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        disabled={busy || loadedCount === 0}
        className="p-2 rounded-lg text-brand-green hover:bg-brand-green/10 border border-transparent hover:border-brand-green/20 disabled:opacity-40 disabled:pointer-events-none transition-colors"
        aria-label={`Download all donations for ${campaignTitle}`}
        aria-expanded={open}
        aria-haspopup="menu"
      >
        {busy ? (
          <span className="w-5 h-5 block border-2 border-brand-green/30 border-t-brand-green rounded-full animate-spin" />
        ) : (
          <DownloadIcon />
        )}
      </button>

      {open && !busy && (
        <>
          <button
            type="button"
            className="fixed inset-0 z-40"
            aria-label="Close download menu"
            onClick={() => setOpen(false)}
          />
          <div className="absolute right-0 top-full mt-1 z-50 min-w-[9.5rem] rounded-xl border border-gray-100 bg-white shadow-lg py-1 overflow-hidden">
            <button
              type="button"
              className="w-full text-left px-3 py-2.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
              onClick={() => runExport('csv')}
            >
              Download CSV (all entries)
            </button>
            <button
              type="button"
              className="w-full text-left px-3 py-2.5 text-xs font-medium text-gray-700 hover:bg-gray-50 border-t border-gray-50"
              onClick={() => runExport('pdf')}
            >
              Download PDF report
            </button>
          </div>
        </>
      )}

      {error && (
        <p className="absolute right-0 top-full mt-1 w-48 text-[10px] text-red-600 text-right z-50">
          {error}
        </p>
      )}
    </div>
  )
}
