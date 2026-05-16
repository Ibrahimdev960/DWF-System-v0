'use client'

import { formatChannelLabel } from '@/lib/utils/channel'
import { drawSlipPdfHeader } from '@/lib/pdf/dwf-pdf-header'
import {
  drawSlipFieldRow,
  registerArabicPdfFont,
  setArabicPdfFont,
  setLatinPdfFont,
  shapeArabicText,
} from '@/lib/pdf/jspdf-arabic'

export interface ReceiptData {
  receiptNumber: string
  donorName: string | null
  amountPkr: number
  channel: string
  campaignTitle: string
  campaignTitleUr?: string | null
  donatedAt: string
  region: string
}

export interface DistributionSlipData {
  reference: string
  beneficiary: string
  amountPkr: number
  region: string
  campaignTitle: string
  distributedAt: string
  notes: string | null
}

const SLIP_TAGLINE = 'بفیضان نظر بابا دلدار'
const SLIP_LAYOUT = { margin: 15, valueX: 52 }

function formatSlipDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-PK', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

function formatSlipAmount(amount: number) {
  return `PKR ${amount.toLocaleString('en-US')}`
}

function drawSlipFooter(doc: import('jspdf').jsPDF, y: number) {
  const W = doc.internal.pageSize.getWidth()
  const pageH = doc.internal.pageSize.getHeight()
  const { margin } = SLIP_LAYOUT

  if (y < pageH - 28) {
    doc.setDrawColor(220, 220, 220)
    doc.line(margin, y, W - margin, y)
    y += 8
  }

  setLatinPdfFont(doc, 'normal')
  doc.setFontSize(8)
  doc.setTextColor(120, 120, 120)
  doc.text('This is a computer-generated document. No signature required.', W / 2, y, {
    align: 'center',
  })

  setArabicPdfFont(doc)
  doc.setFontSize(8)
  doc.setTextColor(100, 100, 100)
  doc.text(shapeArabicText('خدمت خلق — Service to Humanity'), W / 2, y + 5, { align: 'center' })

  doc.setDrawColor(94, 201, 160)
  doc.setLineWidth(0.3)
  doc.line(margin, pageH - 10, W - margin, pageH - 10)
  setLatinPdfFont(doc, 'normal')
  doc.setFontSize(7)
  doc.setTextColor(94, 140, 110)
  doc.text('www.dildarwelfare.org | info@dildarwelfare.org', W / 2, pageH - 5, { align: 'center' })
}

async function createSlipDoc() {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a5' })
  await registerArabicPdfFont(doc)
  return doc
}

export async function generateReceiptPDF(data: ReceiptData): Promise<void> {
  const doc = await createSlipDoc()
  const W = doc.internal.pageSize.getWidth()
  const { margin, valueX } = SLIP_LAYOUT
  const rowLayout = { margin, valueX, pageWidth: W }

  let y = await drawSlipPdfHeader(doc, {
    documentTitle: 'Donation Receipt',
    taglineUr: SLIP_TAGLINE,
  })

  setLatinPdfFont(doc, 'bold')
  doc.setFontSize(11)
  doc.setTextColor(30, 30, 30)
  doc.text(`Receipt #: ${data.receiptNumber}`, margin, y)
  y += 6

  doc.setDrawColor(200, 200, 200)
  doc.line(margin, y, W - margin, y)
  y += 4

  const campaignDisplay = data.campaignTitleUr ?? data.campaignTitle

  const rows: [string, string][] = [
    ['Donor', data.donorName ?? 'Anonymous'],
    ['Amount', formatSlipAmount(data.amountPkr)],
    ['Channel', formatChannelLabel(data.channel)],
    ['Campaign', campaignDisplay],
    ['Region', data.region],
    ['Date', formatSlipDate(data.donatedAt)],
  ]

  for (const [label, value] of rows) {
    y = drawSlipFieldRow(doc, label, value, y, rowLayout)
  }

  drawSlipFooter(doc, y + 4)
  doc.save(`${data.receiptNumber}.pdf`)
}

export async function generateDistributionSlipPDF(data: DistributionSlipData): Promise<void> {
  const doc = await createSlipDoc()
  const W = doc.internal.pageSize.getWidth()
  const { margin, valueX } = SLIP_LAYOUT
  const rowLayout = { margin, valueX, pageWidth: W }

  let y = await drawSlipPdfHeader(doc, {
    documentTitle: 'Aid Distribution Record',
    taglineUr: SLIP_TAGLINE,
  })

  setLatinPdfFont(doc, 'bold')
  doc.setFontSize(11)
  doc.setTextColor(30, 30, 30)
  doc.text(`Ref: ${data.reference}`, margin, y)
  y += 6

  doc.setDrawColor(200, 200, 200)
  doc.line(margin, y, W - margin, y)
  y += 4

  const rows: [string, string][] = [
    ['Beneficiary', data.beneficiary],
    ['Amount', formatSlipAmount(data.amountPkr)],
    ['Campaign', data.campaignTitle],
    ['Region', data.region],
    ['Date', formatSlipDate(data.distributedAt)],
  ]

  for (const [label, value] of rows) {
    y = drawSlipFieldRow(doc, label, value, y, rowLayout)
  }

  if (data.notes) {
    y = drawSlipFieldRow(doc, 'Notes', data.notes, y, rowLayout)
  }

  drawSlipFooter(doc, y + 4)
  doc.save(`${data.reference.replace(/[^a-zA-Z0-9-]/g, '_')}.pdf`)
}
