'use client'
import { formatPKR, formatDate } from '@/lib/utils'

interface ImpactCardProps {
  campaignName: string
  familiesHelped: number
  totalDistributed: number
  region?: string
  date: string
}

export function ImpactCard({ campaignName, familiesHelped, totalDistributed, region, date }: ImpactCardProps) {
  return (
    <div
      id="impact-card"
      className="bg-[#0f1923] text-white p-6 rounded-2xl w-full"
    >
      <div className="text-brand-green text-[10px] font-semibold tracking-[0.15em] uppercase mb-4">
        Dildar Welfare Foundation
      </div>
      <div className="text-4xl font-bold mb-1 text-white">{familiesHelped}</div>
      <div className="text-brand-light text-sm mb-1">families helped</div>
      <div className="text-brand-muted text-xs mb-5">in {campaignName}</div>

      <div className="border-t border-white/10 pt-4">
        <div className="text-2xl font-semibold text-white">{formatPKR(totalDistributed)}</div>
        <div className="text-brand-muted text-xs mt-1">
          distributed with dignity · {region ?? 'All regions'} · {formatDate(date)}
        </div>
      </div>

      <div className="mt-5 flex items-center gap-2">
        <div className="w-6 h-6 rounded-full bg-brand-green flex items-center justify-center">
          <svg className="w-3 h-3 text-brand-dark" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
          </svg>
        </div>
        <div className="text-xs text-brand-muted italic">
          بفیضان نظر بابا دلدار — No beneficiary names are ever disclosed
        </div>
      </div>
    </div>
  )
}
