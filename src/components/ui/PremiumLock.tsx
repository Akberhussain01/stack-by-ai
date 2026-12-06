import { Check, Crown, LockKeyhole } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'
import { Button } from './Button'

const BENEFITS = [
  'Full AI directory',
  'Unlimited Stack Assistant',
  'Advanced comparisons',
  'Premium collections',
  'Unlimited favorites',
]

export function PremiumLock({
  title = 'Stack Premium',
  description = 'Unlock the full AI discovery experience.',
  compact = false,
  children,
}: {
  title?: string
  description?: string
  compact?: boolean
  children?: ReactNode
}) {
  return (
    <div
      className={cn(
        'card relative overflow-hidden border-violet/25',
        compact ? 'p-5' : 'p-6 sm:p-8',
      )}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          background:
            'radial-gradient(600px 220px at 85% -20%, rgba(139,92,246,0.18), transparent 70%), radial-gradient(400px 200px at 0% 100%, rgba(61,126,255,0.12), transparent 70%)',
        }}
      />
      <div className="relative">
        <span className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-violet/30 bg-violet/10 text-violet">
          {compact ? <LockKeyhole size={18} /> : <Crown size={19} />}
        </span>
        <h3 className={cn('font-semibold text-ink', compact ? 'text-base' : 'text-xl')}>{title}</h3>
        <p className="mt-1 max-w-md text-sm text-muted">{description}</p>
        {children}
        <ul className={cn('mt-4 grid gap-x-6 gap-y-2', compact ? 'sm:grid-cols-2' : 'sm:grid-cols-2')}>
          {BENEFITS.map((b) => (
            <li key={b} className="flex items-center gap-2 text-[13px] text-muted">
              <Check size={14} className="shrink-0 text-violet" aria-hidden="true" /> {b}
            </li>
          ))}
        </ul>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button to="/pricing" variant="premium" size={compact ? 'sm' : 'md'}>
            Upgrade for $1 →
          </Button>
          <span className="text-xs text-faint">Cancel anytime · demo checkout</span>
        </div>
      </div>
    </div>
  )
}
