import type { ReactNode } from 'react'
import { Crown, Flame, Sparkles, Star } from 'lucide-react'
import { cn } from '@/utils/cn'
import type { Pricing } from '@/types'

export type BadgeTone =
  | 'free'
  | 'freemium'
  | 'paid'
  | 'trending'
  | 'sponsored'
  | 'premium'
  | 'choice'
  | 'neutral'
  | 'new'

export function Badge({
  tone = 'neutral',
  children,
  className,
}: {
  tone?: BadgeTone
  children: ReactNode
  className?: string
}) {
  return <span className={cn('badge', `badge-${tone}`, className)}>{children}</span>
}

export function PricingBadge({ pricing }: { pricing: Pricing }) {
  const label = pricing === 'free' ? 'Free' : pricing === 'freemium' ? 'Freemium' : 'Paid'
  return <Badge tone={pricing}>{label}</Badge>
}

export function TrendBadge() {
  return (
    <Badge tone="trending">
      <Flame size={11} aria-hidden="true" /> Trending
    </Badge>
  )
}

export function SponsoredBadge() {
  return (
    <Badge tone="sponsored">
      <Sparkles size={11} aria-hidden="true" /> Sponsored
    </Badge>
  )
}

export function PremiumBadge() {
  return (
    <Badge tone="premium">
      <Crown size={11} aria-hidden="true" /> Premium
    </Badge>
  )
}

export function ChoiceBadge() {
  return (
    <Badge tone="choice">
      <Star size={11} aria-hidden="true" /> Editor’s Choice
    </Badge>
  )
}
