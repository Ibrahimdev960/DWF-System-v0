import Image from 'next/image'
import { cn } from '@/lib/utils'

const LOGO_SRC = '/icons/icon-192.png'

type DwfLogoProps = {
  size?: number
  className?: string
  priority?: boolean
}

/** DWF welfare logo (mint green, DW mark). */
export function DwfLogo({ size = 64, className, priority }: DwfLogoProps) {
  return (
    <Image
      src={LOGO_SRC}
      alt="Dildar Welfare Foundation"
      width={size}
      height={size}
      className={cn('object-contain', className)}
      priority={priority}
    />
  )
}
