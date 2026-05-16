import { DwfLogo } from '@/components/shared/DwfLogo'
import { cn } from '@/lib/utils'

type AuthBrandingProps = {
  size?: 'md' | 'lg'
  className?: string
}

/** Shared welfare branding for sign-in / auth screens — matches in-app light theme. */
export function AuthBranding({ size = 'lg', className }: AuthBrandingProps) {
  const logoSize = size === 'lg' ? 72 : 56

  return (
    <div
      className={cn(
        'flex flex-col items-center text-center rounded-2xl bg-brand-green/10 border border-brand-green/20 px-6 py-7',
        className
      )}
    >
      <DwfLogo size={logoSize} className="rounded-2xl mb-4 shadow-sm" priority />
      <h1 className="text-xl font-bold text-gray-900 leading-snug">
        Dildar Welfare Foundation
      </h1>
      <p className="text-sm text-gray-500 mt-1.5" dir="rtl">
        دلدار ویلفیئر فاؤنڈیشن
      </p>
      <p className="text-xs font-medium text-brand-green mt-2">بفیضان نظر بابا دلدار</p>
    </div>
  )
}
