import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

export function BarChart({
  data,
  height = 140,
  className,
}: {
  data: { label: string; value: number }[]
  height?: number
  className?: string
}) {
  const max = Math.max(1, ...data.map((d) => d.value))
  return (
    <div className={cn('w-full', className)} role="img" aria-label="Activity by day">
      <div className="flex items-end gap-2" style={{ height }}>
        {data.map((d) => {
          const pct = Math.max(3, Math.round((d.value / max) * 100))
          return (
            <div key={d.label} className="group flex h-full flex-1 flex-col justify-end gap-1.5">
              <div
                className="relative w-full rounded-t-md bg-gradient-to-t from-accent/25 to-accent/70 transition-all group-hover:to-accent"
                style={{ height: `${pct}%` }}
                title={`${d.label}: ${d.value}`}
              >
                <span className="pointer-events-none absolute -top-6 left-1/2 hidden -translate-x-1/2 rounded-md border border-line bg-panel px-1.5 py-0.5 text-[10px] text-ink group-hover:block">
                  {d.value}
                </span>
              </div>
              <span className="truncate text-center text-[10px] text-faint">{d.label}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function StatCard({
  label,
  value,
  hint,
  icon,
}: {
  label: string
  value: string | number
  hint?: string
  icon?: ReactNode
}) {
  return (
    <div className="card p-4">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[11px] font-medium tracking-wide text-muted uppercase">{label}</p>
        {icon && <span className="text-faint">{icon}</span>}
      </div>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-ink">{value}</p>
      {hint && <p className="mt-1 text-[11px] text-faint">{hint}</p>}
    </div>
  )
}
