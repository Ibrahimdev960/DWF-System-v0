import type { jsPDF } from 'jspdf'
import ArabicReshaper from 'arabic-reshaper'

const FONT_URL = '/fonts/NotoSansArabic-Regular.ttf'
const FONT_FILE = 'NotoSansArabic-Regular.ttf'
const FONT_NAME = 'NotoSansArabic'

let fontBase64Cache: string | null = null

function arrayBufferToBase64(buffer: ArrayBuffer) {
  const bytes = new Uint8Array(buffer)
  let binary = ''
  const chunk = 0x8000
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk))
  }
  return btoa(binary)
}

async function getFontBase64() {
  if (fontBase64Cache) return fontBase64Cache
  const res = await fetch(FONT_URL)
  if (!res.ok) throw new Error('Failed to load PDF font')
  fontBase64Cache = arrayBufferToBase64(await res.arrayBuffer())
  return fontBase64Cache
}

export function hasArabicScript(text: string) {
  return /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(text)
}

export function shapeArabicText(text: string) {
  if (!hasArabicScript(text)) return text
  return ArabicReshaper.convertArabic(text) as string
}

export async function registerArabicPdfFont(doc: jsPDF) {
  const base64 = await getFontBase64()
  doc.addFileToVFS(FONT_FILE, base64)
  doc.addFont(FONT_FILE, FONT_NAME, 'normal')
}

export function setLatinPdfFont(doc: jsPDF, style: 'normal' | 'bold' = 'normal') {
  doc.setFont('helvetica', style)
}

export function setArabicPdfFont(doc: jsPDF) {
  doc.setFont(FONT_NAME, 'normal')
}

/** Draw text in a table cell; returns line count used. */
export function drawPdfCell(
  doc: jsPDF,
  text: string,
  x: number,
  y: number,
  width: number,
  options?: { arabic?: boolean; align?: 'left' | 'right' | 'center' }
) {
  const arabic = options?.arabic ?? hasArabicScript(text)
  const align = options?.align ?? (arabic ? 'right' : 'left')
  const display = arabic ? shapeArabicText(text) : text
  const maxWidth = width - 2

  if (arabic) setArabicPdfFont(doc)
  else setLatinPdfFont(doc)

  const lines = doc.splitTextToSize(display, maxWidth)
  const anchorX = align === 'right' ? x + width - 1 : align === 'center' ? x + width / 2 : x + 1
  doc.text(lines, anchorX, y, { align, maxWidth })
  return Array.isArray(lines) ? lines.length : 1
}

/** Label + value row for A5 slips (receipts); returns new Y. */
export function drawSlipFieldRow(
  doc: jsPDF,
  label: string,
  value: string,
  y: number,
  layout: { margin: number; valueX: number; pageWidth: number }
): number {
  const { margin, valueX, pageWidth } = layout
  const valueWidth = pageWidth - valueX - margin

  setLatinPdfFont(doc, 'normal')
  doc.setFontSize(9)
  doc.setTextColor(120, 120, 120)
  doc.text(label, margin, y)

  const arabic = hasArabicScript(value)
  const display = arabic ? shapeArabicText(value) : value
  if (arabic) setArabicPdfFont(doc)
  else setLatinPdfFont(doc, 'bold')
  doc.setFontSize(10)
  doc.setTextColor(30, 30, 30)

  const lines = doc.splitTextToSize(display, valueWidth)
  if (arabic) {
    doc.text(lines, pageWidth - margin, y, { align: 'right', maxWidth: valueWidth })
  } else {
    doc.text(lines, valueX, y)
  }

  const lineCount = Array.isArray(lines) ? lines.length : 1
  return y + Math.max(10, lineCount * 5 + 2)
}
