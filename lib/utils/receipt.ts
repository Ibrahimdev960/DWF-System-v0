'use client'

export interface ReceiptData {
  receiptNumber: string
  donorName: string | null
  amountPkr: number
  channel: string
  campaignTitle: string
  donatedAt: string
  region: string
}

function formatChannelLabel(channel: string): string {
  const labels: Record<string, string> = {
    easypaisa: 'Easypaisa',
    jazzcash: 'JazzCash',
    bank_transfer: 'Bank Transfer',
    cash: 'Cash',
  }
  return labels[channel] ?? channel.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
}

export async function generateReceiptPDF(data: ReceiptData): Promise<void> {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a5' })

  const W = doc.internal.pageSize.getWidth()
  let y = 20

  // Header
  doc.setFillColor(15, 25, 35)
  doc.rect(0, 0, W, 40, 'F')
  doc.setTextColor(94, 201, 160)
  doc.setFontSize(16)
  doc.setFont('helvetica', 'bold')
  doc.text('DILDAR WELFARE FOUNDATION', W / 2, 15, { align: 'center' })
  doc.setFontSize(9)
  doc.setTextColor(176, 205, 216)
  doc.text('Donation Receipt', W / 2, 23, { align: 'center' })
  doc.text('بفیضان نظر بابا دلدار', W / 2, 31, { align: 'center' })

  y = 50
  doc.setTextColor(30, 30, 30)
  doc.setFontSize(11)
  doc.setFont('helvetica', 'bold')
  doc.text(`Receipt #: ${data.receiptNumber}`, 15, y)

  y += 8
  doc.setDrawColor(200, 200, 200)
  doc.line(15, y, W - 15, y)

  const rows = [
    ['Donor', data.donorName ?? 'Anonymous'],
    ['Amount', `PKR ${data.amountPkr.toLocaleString()}`],
    ['Channel', formatChannelLabel(data.channel)],
    ['Campaign', data.campaignTitle],
    ['Region', data.region],
    ['Date', new Date(data.donatedAt).toLocaleDateString('en-PK', { year: 'numeric', month: 'long', day: 'numeric' })],
  ]

  rows.forEach(([label, value]) => {
    y += 10
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.setTextColor(120, 120, 120)
    doc.text(label, 15, y)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10)
    doc.setTextColor(30, 30, 30)
    doc.text(value, 70, y)
  })

  y += 14
  doc.line(15, y, W - 15, y)
  y += 8
  doc.setFont('helvetica', 'italic')
  doc.setFontSize(8)
  doc.setTextColor(120, 120, 120)
  doc.text('This is a computer-generated receipt. No signature required.', W / 2, y, { align: 'center' })
  y += 5
  doc.text('خدمت خلق — Service to Humanity', W / 2, y, { align: 'center' })

  // Footer bar
  doc.setFillColor(15, 25, 35)
  const pageH = doc.internal.pageSize.getHeight()
  doc.rect(0, pageH - 12, W, 12, 'F')
  doc.setTextColor(94, 201, 160)
  doc.setFontSize(7)
  doc.text('www.dildarwelfare.org | info@dildarwelfare.org', W / 2, pageH - 5, { align: 'center' })

  doc.save(`${data.receiptNumber}.pdf`)
}
