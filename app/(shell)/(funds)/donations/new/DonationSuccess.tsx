'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { generateReceiptPDF, type ReceiptData } from '@/lib/utils/receipt'
import { formatPKR } from '@/lib/utils'

interface DonationSuccessProps {
  receipt: ReceiptData
  onAddAnother: () => void
}

export function DonationSuccess({ receipt, onAddAnother }: DonationSuccessProps) {
  const router = useRouter()
  const [pdfError, setPdfError] = useState('')
  const [isDownloading, setIsDownloading] = useState(false)
  const [autoDownloaded, setAutoDownloaded] = useState(false)
  const autoDownloadStarted = useRef(false)

  const downloadPdf = async () => {
    setIsDownloading(true)
    setPdfError('')
    try {
      await generateReceiptPDF(receipt)
    } catch {
      setPdfError('Could not generate PDF. Please try again.')
    } finally {
      setIsDownloading(false)
    }
  }

  useEffect(() => {
    if (autoDownloadStarted.current) return
    autoDownloadStarted.current = true

    let cancelled = false
    ;(async () => {
      try {
        await generateReceiptPDF(receipt)
        if (!cancelled) setAutoDownloaded(true)
      } catch {
        if (!cancelled) {
          setPdfError('Receipt saved, but PDF download failed. Tap the button below to retry.')
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [receipt])

  return (
    <div className="page-content px-4 pb-8 flex flex-col items-center justify-center min-h-[80vh]">
      <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-4">
        <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <h2 className="text-xl font-bold text-gray-900 mb-1">Donation Recorded!</h2>
      <p className="text-sm text-gray-500 mb-4">جزاکم اللہ خیرا</p>

      <Card className="w-full mb-4">
        <div className="text-center border-b border-gray-50 pb-3 mb-3">
          <p className="text-xs text-gray-400 mb-1">Receipt Number</p>
          <p className="font-mono text-lg font-bold text-brand-green">{receipt.receiptNumber}</p>
        </div>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-gray-500">Amount</dt>
            <dd className="font-semibold text-gray-900">{formatPKR(receipt.amountPkr)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-gray-500">Donor</dt>
            <dd className="font-medium text-gray-900 text-right">{receipt.donorName ?? 'Anonymous'}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-gray-500">Campaign</dt>
            <dd className="font-medium text-gray-900 text-right">{receipt.campaignTitle}</dd>
          </div>
        </dl>
      </Card>

      {autoDownloaded && !pdfError && (
        <p className="text-xs text-green-600 mb-3 text-center">PDF receipt downloaded to your device</p>
      )}
      {pdfError && (
        <p className="text-xs text-amber-600 mb-3 text-center">{pdfError}</p>
      )}

      <Button
        fullWidth
        size="lg"
        loading={isDownloading}
        onClick={downloadPdf}
        className="mb-2"
      >
        {isDownloading ? 'Generating PDF…' : 'Download PDF Receipt'}
      </Button>
      <Button fullWidth onClick={() => router.push('/donations')} size="lg" variant="outline">
        View Donations
      </Button>
      <Button fullWidth variant="ghost" onClick={onAddAnother} className="mt-2">
        Add Another Donation
      </Button>
    </div>
  )
}
