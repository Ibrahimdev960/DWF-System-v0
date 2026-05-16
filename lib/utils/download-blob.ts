/** Trigger a file download from a Blob (reliable across Chrome/Edge). */
export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.style.display = 'none'
  link.rel = 'noopener'
  document.body.appendChild(link)
  link.click()
  requestAnimationFrame(() => {
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 120_000)
  })
}

/** ASCII-only filename safe for Windows downloads folder. */
export function safeDownloadFilename(label: string, ext: string) {
  const base =
    label
      .normalize('NFKD')
      .replace(/[^\w\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .slice(0, 72) || 'dwf-export'
  return `DWF-${base}.${ext}`
}
