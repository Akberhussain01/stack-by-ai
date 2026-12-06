import { useId } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '@/utils/cn'

function Mark({ size = 30 }: { size?: number }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
          <stop stopColor="#6C9CFF" />
          <stop offset="1" stopColor="#9A6BFF" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="#0C0F17" />
      <rect x="1" y="1" width="62" height="62" rx="15" stroke="rgba(255,255,255,0.1)" />
      <path d="M32 13 53 24 32 35 11 24 32 13Z" fill={`url(#${id})`} />
      <path
        d="M11 32.5 32 43l21-10.5"
        stroke={`url(#${id})`}
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.82"
      />
      <path
        d="M11 41 32 51.5 53 41"
        stroke={`url(#${id})`}
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.5"
      />
    </svg>
  )
}

export function BrandLogo({
  className,
  size = 30,
  clickable = true,
}: {
  className?: string
  size?: number
  clickable?: boolean
}) {
  const content = (
    <span className={cn('inline-flex select-none items-center gap-2.5', className)}>
      <Mark size={size} />
      <span className="leading-none">
        <span className="text-[15px] font-semibold tracking-tight text-ink">Stack</span>{' '}
        <span className="text-[15px] font-medium tracking-tight text-muted">by AI</span>
      </span>
    </span>
  )
  if (!clickable) return content
  return (
    <Link to="/" aria-label="Stack by AI — home" className="rounded-lg">
      {content}
    </Link>
  )
}
