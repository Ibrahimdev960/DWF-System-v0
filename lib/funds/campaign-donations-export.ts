import type { DonationListRow } from '@/lib/data/donations.types'
import { formatChannelLabel } from '@/lib/utils/channel'
import { downloadBlob, safeDownloadFilename } from '@/lib/utils/download-blob'
import { drawPdfCell, hasArabicScript, registerArabicPdfFont, setLatinPdfFont } from '@/lib/pdf/jspdf-arabic'
import { drawCampaignPdfHeader } from '@/lib/pdf/dwf-pdf-header'

function escapeCsvCell(value: string) {
  const s = value.replace(/"/g, '""')
  return /[",\n\r]/.test(s) ? `"${s}"` : s
}

function formatExportDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-PK', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function formatPdfAmount(amount: number) {
  return `PKR ${amount.toLocaleString('en-US')}`
}

export function buildCampaignDonationsCsv(donations: DonationListRow[]) {
  const headers = [
    'Receipt #',
    'Donor',
    'Phone',
    'Amount (PKR)',
    'Channel',
    'Region',
    'Date',
    'Notes',
  ]

  const rows = donations.map(d => [
    d.receipt_number ?? '',
    d.donor_name ?? 'Anonymous',
    d.donor_phone ?? '',
    String(Number(d.amount_pkr)),
    formatChannelLabel(d.channel),
    d.regions?.name_en ?? '',
    formatExportDate(d.donated_at),
    d.notes ?? '',
  ])

  return [headers, ...rows].map(row => row.map(escapeCsvCell).join(',')).join('\r\n')
}

export function downloadCampaignDonationsCsv(
  donations: DonationListRow[],
  campaignTitle: string
) {
  const csv = buildCampaignDonationsCsv(donations)
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' })
  downloadBlob(blob, safeDownloadFilename(campaignTitle, 'csv'))
}

export async function downloadCampaignDonationsPdf(
  donations: DonationListRow[],
  campaignTitle: string,
  campaignTitleUr: string | null,
  subtotal: number
) {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  await registerArabicPdfFont(doc)

  const W = doc.internal.pageSize.getWidth()
  const margin = 14
  const colWidths = [30, 52, 24, 22, 22, 24]
  const headers = ['Receipt', 'Donor', 'Amount', 'Channel', 'Region', 'Date']
  const titleUr = campaignTitleUr ?? ''
  const titleEn = campaignTitle || 'Campaign'
  const lineHeight = 5

  const drawHeader = async () =>
    drawCampaignPdfHeader(doc, {
      titleUr,
      titleEn,
      entryCount: donations.length,
      subtotalLabel: formatPdfAmount(subtotal),
    })

  const drawTableHead = (y: number) => {
    doc.setFillColor(240, 248, 244)
    doc.rect(margin, y, W - margin * 2, 8, 'F')
    setLatinPdfFont(doc, 'bold')
    doc.setFontSize(8)
    doc.setTextColor(60, 60, 60)
    let x = margin + 1
    headers.forEach((h, i) => {
      const align = i === 1 ? 'right' : 'left'
      const anchor = align === 'right' ? x + colWidths[i] - 1 : x
      doc.text(h, anchor, y + 5.5, { align })
      x += colWidths[i]
    })
    return y + 10
  }

  let y = await drawHeader()
  y = drawTableHead(y)
  doc.setFontSize(7.5)

  for (const d of donations) {
    if (y > 268) {
      doc.addPage()
      y = await drawHeader()
      y = drawTableHead(y)
    }

    const donor = d.donor_name ?? 'Anonymous'
    const cells: { text: string; arabic?: boolean; align?: 'left' | 'right' }[] = [
      { text: d.receipt_number ?? '-', align: 'left' },
      { text: donor, arabic: hasArabicScript(donor), align: 'right' },
      { text: formatPdfAmount(Number(d.amount_pkr)), align: 'left' },
      { text: formatChannelLabel(d.channel), align: 'left' },
      { text: d.regions?.name_en ?? '-', align: 'left' },
      { text: formatExportDate(d.donated_at), align: 'left' },
    ]

    let x = margin + 1
    let maxLines = 1
    for (let i = 0; i < cells.length; i++) {
      const cell = cells[i]
      doc.setTextColor(40, 40, 40)
      const lines = drawPdfCell(doc, cell.text, x, y, colWidths[i], {
        arabic: cell.arabic,
        align: cell.align,
      })
      maxLines = Math.max(maxLines, lines)
      x += colWidths[i]
    }
    y += maxLines * lineHeight + 2
  }

  const blob = doc.output('blob')
  downloadBlob(blob, safeDownloadFilename(titleEn || titleUr, 'pdf'))
}
