import { Star } from 'lucide-react'
import { formatNumber } from '@/utils/format'
import { cn } from '@/utils/cn'

export function Rating({
  value,
  count,
  className,
}: {
  value: number
  count?: number
  className?: string
}) {
  return (
    <span className={cn('inline-flex items-center gap-1 text-xs text-muted', className)}>
      <Star size={13} className="fill-warn text-warn" aria-hidden="true" />
      <span className="font-semibold text-ink">{value.toFixed(1)}</span>
      {count !== undefined && <span className="text-faint">({formatNumber(count)})</span>}
      <span className="sr-only">out of 5</span>
    </span>
  )
}

export function StarRow({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={size}
          aria-hidden="true"
          className={i <= Math.round(value) ? 'fill-warn text-warn' : 'text-line-strong'}
        />
      ))}
    </span>
  )
}
