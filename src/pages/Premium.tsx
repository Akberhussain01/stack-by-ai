import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Check,
  Crown,
  Layers,
  MessagesSquare,
  MousePointerClick,
  Scale,
  Sparkles,
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { useData } from '@/contexts/DataContext'
import { useSeo } from '@/hooks/useSeo'
import { Button } from '@/components/ui/Button'
import { PremiumLock } from '@/components/ui/PremiumLock'
import { cn } from '@/utils/cn'

const BENEFITS = [
  { icon: Layers, title: 'Full AI directory', text: 'Every tool in the catalog, including premium-only listings.' },
  { icon: MessagesSquare, title: 'Unlimited Stack Assistant', text: 'No daily cap, within fair-use rate limits.' },
  { icon: Scale, title: 'Advanced comparisons', text: 'Compare up to four tools side by side.' },
  { icon: Sparkles, title: 'Premium collections', text: 'Role-based stacks curated for focused outcomes.' },
  { icon: MousePointerClick, title: 'Unlimited favorites', text: 'Save as many tools as you need to My Stack.' },
  { icon: Crown, title: 'Early access', text: 'See newly added AI tools before the general directory.' },
]

const INCLUDED = [
  'Full AI directory',
  'Unlimited Stack Assistant',
  'Advanced AI recommendations',
  'Advanced comparisons',
  'Premium AI collections',
  'Unlimited favorites',
  'Advanced filters',
  'Premium discovery features',
  'Early access to new tools',
  'Reduced promotional interruptions',
]

export function Premium() {
  const { isPremium } = useAuth()
  const { settings } = useData()
  useSeo({
    title: 'Stack Premium',
    description:
      'Unlock the full AI discovery experience — full directory, unlimited Stack Assistant, advanced comparisons and premium collections.',
    path: '/premium',
  })

  const period = settings.billingPeriod === 'year' ? 'year' : 'month'

  return (
    <div>
      <section className="relative overflow-hidden">
        <div className="hero-atmos" aria-hidden="true" />
        <div className="wrap relative py-14 sm:py-20">
          <div className="mx-auto max-w-3xl text-center">
            <span className="badge badge-premium"><Crown size={11} /> Stack Premium</span>
            <h1 className="mt-5 text-4xl font-semibold tracking-[-0.02em] text-ink sm:text-6xl">
              Unlock your
              <br />
              <span className="text-gradient">full AI stack.</span>
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
              The complete directory, unlimited Stack Assistant, deeper comparisons and premium
              collections — for ${settings.premiumPrice}/{period}.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button to={isPremium ? '/account' : '/pricing'} variant="premium" size="lg">
                {isPremium ? 'Manage subscription' : `Get Premium — $${settings.premiumPrice}/${period}`}
                <ArrowRight size={16} />
              </Button>
              <Button to="/explore" variant="secondary" size="lg">
                Keep exploring free
              </Button>
            </div>
            <div className="mx-auto mt-8 flex max-w-md flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] text-faint">
              <span className="inline-flex items-center gap-1.5"><Check size={12} className="text-success" /> Cancel anytime</span>
              <span className="inline-flex items-center gap-1.5"><Check size={12} className="text-success" /> Demo checkout</span>
              <span className="inline-flex items-center gap-1.5"><Check size={12} className="text-success" /> No card data stored</span>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {BENEFITS.map((b) => (
            <div key={b.title} className="card p-5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-violet/25 bg-violet/10 text-violet">
                <b.icon size={16} />
              </span>
              <h2 className="mt-3.5 text-sm font-semibold text-ink">{b.title}</h2>
              <p className="mt-1 text-[12.5px] leading-relaxed text-muted">{b.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="wrap mt-16">
        <div className="grid gap-4 lg:grid-cols-[1.1fr_1fr]">
          <div className="card p-6 sm:p-8">
            <p className="text-[11px] font-semibold tracking-[0.12em] text-faint uppercase">What’s included</p>
            <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {INCLUDED.map((f) => (
                <li key={f} className="flex items-start gap-2 text-[13px] text-muted">
                  <Check size={14} className="mt-0.5 shrink-0 text-violet" /> {f}
                </li>
              ))}
            </ul>
            <div className="mt-6 rounded-xl border border-violet/25 bg-violet/[0.06] p-4">
              <p className="text-sm font-semibold text-ink">
                ${settings.premiumPrice} <span className="text-xs font-normal text-muted">/ {period}</span>
              </p>
              <Button to={isPremium ? '/account' : '/pricing'} variant="premium" className="mt-3 w-full" size="sm">
                {isPremium ? 'Manage subscription' : 'Unlock Stack Premium'}
              </Button>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <PremiumLock
              title="Premium-only tools"
              description="Some AI tools are reserved for Premium members. This is exactly what a free account sees."
              compact
            />
            <div className="card p-5">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
                <Check size={14} className="text-success" /> What Premium includes
              </h2>
              <p className="mt-1.5 text-[12px] leading-relaxed text-muted">
                Access to Stack by AI’s premium discovery features only.
              </p>
              <h2 className="mt-4 flex items-center gap-2 text-sm font-semibold text-ink">
                <span className="text-danger">✕</span> What it does not include
              </h2>
              <p className="mt-1.5 text-[12px] leading-relaxed text-muted">
                Paid third-party AI subscriptions. ChatGPT Plus, Claude Pro, Midjourney, Cursor Pro
                and similar plans are sold separately by those providers.
              </p>
              <Link to="/affiliate-disclosure" className="mt-3 inline-block text-[11px] text-accent-soft hover:underline">
                Affiliate disclosure →
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap mt-16">
        <h2 className="text-center text-lg font-semibold text-ink">Frequently asked</h2>
        <div className="mx-auto mt-4 max-w-2xl space-y-2">
          {[
            ['Is Premium really $1?', `The demo is configured at $${settings.premiumPrice}/${period}. Pricing and billing period are configurable by an administrator.`],
            ['Do I need Premium to use the site?', 'No. Search, categories, tool pages, reviews and a limited assistant remain free.'],
            ['Can I cancel?', 'Yes — cancel from Account settings at any time.'],
          ].map(([q, a]) => (
            <details key={q} className="card group px-5 py-4 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer items-center justify-between text-sm font-medium text-ink">
                {q}
                <span className={cn('text-faint transition-transform group-open:rotate-45')}>+</span>
              </summary>
              <p className="mt-2 text-[12.5px] leading-relaxed text-muted">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  )
}
