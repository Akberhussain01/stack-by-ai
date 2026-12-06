import { initialsOf, logoGradient } from '@/utils/logo'
import { cn } from '@/utils/cn'

const SIZES = {
  sm: 'h-9 w-9 rounded-[10px] text-[13px]',
  md: 'h-11 w-11 rounded-xl text-[15px]',
  lg: 'h-16 w-16 rounded-2xl text-2xl',
  xl: 'h-20 w-20 rounded-[22px] text-3xl',
}

export function ToolLogo({
  name,
  size = 'md',
  className,
}: {
  name: string
  size?: keyof typeof SIZES
  className?: string
}) {
  const gradient = logoGradient(name)
  return (
    <span
      aria-hidden="true"
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center overflow-hidden font-semibold text-white select-none',
        SIZES[size],
        className,
      )}
      style={{
        background: gradient.background,
        boxShadow: `inset 0 1px 0 rgba(255,255,255,.28), 0 6px 16px -8px ${gradient.glow}`,
      }}
    >
      <span className="relative z-[1]">{initialsOf(name)}</span>
      <span className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent" />
    </span>
  )
}
