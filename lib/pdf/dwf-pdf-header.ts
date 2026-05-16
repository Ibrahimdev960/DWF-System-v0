import type { jsPDF } from 'jspdf'
import {
  hasArabicScript,
  setArabicPdfFont,
  setLatinPdfFont,
  shapeArabicText,
} from '@/lib/pdf/jspdf-arabic'

const LOGO_URL = '/icons/icon-192.png'

let logoDataUrlCache: string | null = null

async function loadDwfLogoDataUrl() {
  if (logoDataUrlCache) return logoDataUrlCache
  const res = await fetch(LOGO_URL)
  if (!res.ok) throw new Error('Failed to load DWF logo')
  const blob = await res.blob()
  logoDataUrlCache = await new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(new Error('Failed to read logo'))
    reader.readAsDataURL(blob)
  })
  return logoDataUrlCache
}

export type CampaignPdfHeaderOptions = {
  titleUr: string
  titleEn: string
  entryCount: number
  subtotalLabel: string
}

export type SlipPdfHeaderOptions = {
  documentTitle: string
  taglineUr?: string
}

type LogoBandLayout = {
  W: number
  margin: number
  headerH: number
  logoSize: number
  logoX: number
  logoY: number
  textX: number
  textMaxW: number
}

async function drawMintLogoBand(doc: jsPDF, headerH: number, logoSize: number): Promise<LogoBandLayout> {
  const W = doc.internal.pageSize.getWidth()
  const margin = 14
  const logoX = margin
  const logoY = 8
  const textX = margin + logoSize + 6
  const textMaxW = W - textX - margin

  doc.setFillColor(240, 248, 244)
  doc.rect(0, 0, W, headerH, 'F')

  const logo = await loadDwfLogoDataUrl()
  if (!logo) throw new Error('DWF logo unavailable')
  doc.addImage(logo, 'PNG', logoX, logoY, logoSize, logoSize)

  doc.setDrawColor(94, 201, 160)
  doc.setLineWidth(0.4)
  doc.line(margin, headerH, W - margin, headerH)

  return { W, margin, headerH, logoSize, logoX, logoY, textX, textMaxW }
}

/** Mint header with logo for single receipt / distribution slip (A5). */
export async function drawSlipPdfHeader(doc: jsPDF, options: SlipPdfHeaderOptions): Promise<number> {
  const headerH = 36
  const logoSize = 16
  const { logoY, textX, textMaxW, headerH: h } = await drawMintLogoBand(doc, headerH, logoSize)

  setLatinPdfFont(doc, 'bold')
  doc.setTextColor(15, 80, 55)
  doc.setFontSize(11)
  doc.text('DILDAR WELFARE FOUNDATION', textX, logoY + 4)

  setLatinPdfFont(doc, 'normal')
  doc.setFontSize(9)
  doc.setTextColor(60, 100, 75)
  doc.text(options.documentTitle, textX, logoY + 10)

  if (options.taglineUr && hasArabicScript(options.taglineUr)) {
    setArabicPdfFont(doc)
    doc.setFontSize(8)
    doc.setTextColor(80, 80, 80)
    const tagline = shapeArabicText(options.taglineUr)
    doc.text(doc.splitTextToSize(tagline, textMaxW), textX + textMaxW, logoY + 15, { align: 'right' })
  }

  return h + 6
}

/** Mint-branded header with logo; returns Y position for content below. */
export async function drawCampaignPdfHeader(
  doc: jsPDF,
  options: CampaignPdfHeaderOptions
): Promise<number> {
  const headerH = 44
  const logoSize = 18
  const { logoY, textX, textMaxW, headerH: h } = await drawMintLogoBand(doc, headerH, logoSize)

  setLatinPdfFont(doc, 'bold')
  doc.setTextColor(15, 80, 55)
  doc.setFontSize(12)
  doc.text('DILDAR WELFARE FOUNDATION', textX, logoY + 5)

  const { titleUr, titleEn } = options
  let titleY = logoY + 12

  if (titleUr && hasArabicScript(titleUr)) {
    setArabicPdfFont(doc)
    doc.setFontSize(10)
    doc.setTextColor(40, 40, 40)
    const urduLines = doc.splitTextToSize(shapeArabicText(titleUr), textMaxW)
    doc.text(urduLines, textX + textMaxW, titleY, { align: 'right' })
    titleY += urduLines.length * 4.5 + 1
    if (titleEn && titleEn !== titleUr) {
      setLatinPdfFont(doc)
      doc.setFontSize(7.5)
      doc.setTextColor(100, 100, 100)
      doc.text(titleEn, textX, titleY)
      titleY += 4
    }
  } else {
    setLatinPdfFont(doc)
    doc.setFontSize(10)
    doc.setTextColor(40, 40, 40)
    doc.text(titleEn || 'Campaign', textX, titleY)
    titleY += 5
  }

  setLatinPdfFont(doc, 'normal')
  doc.setFontSize(7.5)
  doc.setTextColor(94, 140, 110)
  doc.text(
    `${options.entryCount} entries  |  Total ${options.subtotalLabel}  |  ${new Date().toLocaleDateString('en-US')}`,
    textX,
    Math.max(titleY + 2, logoY + logoSize - 2)
  )

  return h + 6
}
