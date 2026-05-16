export type ReceiptPdfData = {
  receiptNumber: string
  donorName: string | null
  amountPkr: number
  channel: string
  campaignTitle: string
  campaignTitleUr?: string | null
  donatedAt: string
  region: string
}

export type DistributionSlipPdfData = {
  reference: string
  beneficiary: string
  amountPkr: number
  region: string
  campaignTitle: string
  distributedAt: string
  notes: string | null
}

export type PdfAssets = {
  logoDataUrl: string
  arabicFontBase64: string
}
