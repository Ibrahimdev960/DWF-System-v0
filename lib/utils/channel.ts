export type DonationChannel = 'easypaisa' | 'jazzcash' | 'bank_transfer' | 'cash' | string

export function formatChannelLabel(channel: string): string {
  const labels: Record<string, string> = {
    easypaisa: 'Easypaisa',
    jazzcash: 'JazzCash',
    bank_transfer: 'Bank Transfer',
    cash: 'Cash',
  }
  return labels[channel] ?? channel.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
}

export const CHANNEL_STYLES: Record<string, { badge: string; dot: string }> = {
  easypaisa: { badge: 'bg-green-100 text-green-800', dot: 'bg-green-500' },
  jazzcash: { badge: 'bg-red-100 text-red-800', dot: 'bg-red-500' },
  bank_transfer: { badge: 'bg-blue-100 text-blue-800', dot: 'bg-blue-500' },
  cash: { badge: 'bg-gray-100 text-gray-700', dot: 'bg-gray-500' },
}

export function getChannelStyle(channel: string) {
  return CHANNEL_STYLES[channel] ?? { badge: 'bg-gray-100 text-gray-600', dot: 'bg-gray-400' }
}
