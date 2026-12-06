import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Check, Crown, ShieldCheck, Sparkles, X } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { useData } from '@/contexts/DataContext'
import { useSeo } from '@/hooks/useSeo'
import { cn } from '@/utils/cn'
import { Button } from '@/components/ui/Button'
import { CheckoutModal } from '@/components/ui/CheckoutModal'

const FREE = [
  'Browse a selection of AI tools',
  'Basic search and filters',
  'Limited Stack Assistant',
  'Basic comparison (2 tools)',
  'Up to 10 favorites',
  'Find My AI',
]

const PREMIUM = [
  'Full AI directory',
  'Unlimited Stack Assistant (fair use)',
  'Advanced comparisons (up to 4 tools)',
  'Premium collections',
  'Unlimited favorites',
  'Advanced filters and search',
  'Premium discovery features',
  'Early access to newly added tools',
  'Reduced promotional interruptions',
]

const ROWS: { label: string; free: string | boolean; premium: string | boolean }[] = [
  { label: 'AI directory', free: 'Selection', premium: 'Full directory' },
  { label: 'Stack Assistant', free: 'Daily limit', premium: 'Unlimited*' },
  { label: 'Compare tools', free: '2 at a time', premium: 'Up to 4' },
  { label: 'Favorites', free: 'Up to 10', premium: 'Unlimited' },
  { label: 'Premium collections', free: false, premium: true },
  { label: 'Advanced filters', free: 'Basic', premium: true },
  { label: 'Find My AI', free: true, premium: true },
  { label: 'Reviews', free: true, premium: true },
]

export function Pricing() {
  const { isAuthenticated, isPremium } = useAuth()
  const { settings } = useData()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  useSeo({
    title: 'Pricing',
    description: 'Stack by AI pricing — free discovery or Stack Premium for $1/month with the full directory and unlimited Stack Assistant.',
    path: '/pricing',
  })

  const period = settings.billingPeriod === 'year' ? 'year' : 'month'

  const start = () => {
    if (isPremium) {
      navigate('/account')
      return
    }
    if (!isAuthenticated) {
      navigate('/login?next=/pricing')
      return
    }
    setOpen(true)
  }

  return (
    <div className="wrap py-10 sm:py-16">
      <header className="mx-auto max-w-2xl text-center">
        <p className="eyebrow justify-center">Pricing</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-5xl">
          Choose your stack
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
          Free gives you real discovery. Premium unlocks the full directory, unlimited assistant
          and advanced tooling — for about the price of a coffee.
        </p>
      </header>

      <div className="mx-auto mt-10 grid max-w-4xl gap-4 md:grid-cols-2">
        <div className="card flex flex-col p-6 sm:p-7">
          <p className="text-[11px] font-semibold tracking-[0.12em] text-faint uppercase">Free</p>
          <p className="mt-3 text-4xl font-semibold tracking-tight text-ink">$0</p>
          <p className="mt-1 text-xs text-muted">Forever free · no card required</p>
          <ul className="mt-6 space-y-2.5">
            {FREE.map((f) => (
              <li key={f} className="flex items-start gap-2 text-[13px] text-muted">
                <Check size={14} className="mt-0.5 shrink-0 text-success" /> {f}
              </li>
            ))}
          </ul>
          <div className="mt-auto pt-7">
            <Button
              variant="secondary"
              className="w-full"
              to={isAuthenticated ? '/explore' : '/signup'}
            >
              Start free
            </Button>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-violet/35 bg-panel/80 backdrop-blur-2xl p-6 sm:p-7">
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(420px 240px at 85% -10%, rgba(139,92,246,0.24), transparent 70%), radial-gradient(300px 180px at 0% 110%, rgba(61,126,255,0.12), transparent 70%)',
            }}
          />
          <div className="relative">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold tracking-[0.12em] text-violet uppercase">Stack Premium</p>
              <span className="badge badge-premium"><Crown size={10} /> Recommended</span>
            </div>
            <p className="mt-3 text-4xl font-semibold tracking-tight text-ink">
              ${settings.premiumPrice}
              <span className="text-sm font-normal text-muted">/{period}</span>
            </p>
            <p className="mt-1 text-xs text-muted">
              {isPremium ? 'Active on your account' : 'Cancel anytime · demo checkout'}
            </p>
            <ul className="mt-6 space-y-2.5">
              {PREMIUM.map((f) => (
                <li key={f} className="flex items-start gap-2 text-[13px] text-muted">
                  <Check size={14} className="mt-0.5 shrink-0 text-violet" /> {f}
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-7">
              <Button variant="premium" className="w-full" onClick={start}>
                {isPremium ? 'Manage subscription' : 'Get Stack Premium'}
                {!isPremium && <ArrowRight size={15} />}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-4 max-w-4xl">
        <p className="text-center text-[11px] text-faint">*Unlimited subject to reasonable fair-use rate limits.</p>
      </div>

      <section className="mx-auto mt-14 max-w-3xl">
        <h2 className="text-center text-lg font-semibold text-ink">Free vs Premium</h2>
        <div className="mt-4 overflow-hidden rounded-2xl border border-line">
          <table className="w-full border-collapse text-left text-[13px]">
            <thead>
              <tr className="border-b border-line bg-ink/[0.02]">
                <th className="px-4 py-3 text-[11px] font-semibold tracking-[0.12em] text-faint uppercase">Feature</th>
                <th className="w-[130px] px-4 py-3 text-[11px] font-semibold tracking-[0.12em] text-faint uppercase">Free</th>
                <th className="w-[160px] px-4 py-3 text-[11px] font-semibold tracking-[0.12em] text-violet uppercase">Premium</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((r) => (
                <tr key={r.label} className="border-b border-line last:border-0">
                  <td className="px-4 py-3 text-muted">{r.label}</td>
                  <td className="px-4 py-3 text-muted">
                    {typeof r.free === 'boolean' ? (
                      r.free ? <Check size={14} className="text-success" /> : <X size={14} className="text-faint" />
                    ) : (
                      r.free
                    )}
                  </td>
                  <td className="px-4 py-3 text-ink">
                    {typeof r.premium === 'boolean' ? (
                      r.premium ? <Check size={14} className="text-violet" /> : <X size={14} className="text-faint" />
                    ) : (
                      r.premium
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mx-auto mt-10 max-w-3xl">
        <div className="card flex items-start gap-3 p-5">
          <ShieldCheck size={18} className="mt-0.5 shrink-0 text-accent-soft" />
          <div className="text-[12px] leading-relaxed text-muted">
            <p className="font-medium text-ink">What Premium includes — and what it doesn’t</p>
            <p className="mt-1.5">
              Stack Premium gives you access to Stack by AI’s premium discovery features. It does{' '}
              <strong className="text-ink">not</strong> include paid subscriptions to third-party AI
              services. A ChatGPT Plus, Claude Pro, Midjourney or Cursor Pro subscription is
              separate and purchased from those providers.
            </p>
            <p className="mt-2">
              This demo simulates checkout for Stripe, Razorpay or PayPal. No card data is collected
              and no charge is made. Production would verify the subscription server-side before
              unlocking features.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-12 max-w-3xl">
        <h2 className="text-center text-lg font-semibold text-ink">Common questions</h2>
        <div className="mt-4 space-y-2">
          {[
            {
              q: 'Can I cancel anytime?',
              a: 'Yes. Premium is monthly and can be cancelled from Account settings; access continues until the period ends.',
            },
            {
              q: 'Does Premium pay for ChatGPT or Midjourney?',
              a: 'No. Premium only unlocks Stack by AI features. Third-party AI subscriptions are separate.',
            },
            {
              q: 'What happens when I hit the free assistant limit?',
              a: 'You’ll see an upgrade prompt. The daily limit resets the next day and is configurable by admins.',
            },
            {
              q: 'Is payment secure?',
              a: 'This demo never collects card details. In production, checkout is handled by the payment provider and verified on the server.',
            },
          ].map((f) => (
            <details key={f.q} className="card group px-5 py-4 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer items-center justify-between gap-3 text-sm font-medium text-ink">
                {f.q}
                <span className="text-faint transition-transform group-open:rotate-45"><Sparkles size={14} /></span>
              </summary>
              <p className="mt-2 text-[12.5px] leading-relaxed text-muted">{f.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-6 text-center text-[11px] text-faint">
          By upgrading you agree to the{' '}
          <Link to="/terms" className="link">Terms</Link> and{' '}
          <Link to="/privacy" className="link">Privacy Policy</Link>.
        </p>
      </section>

      <CheckoutModal open={open} onClose={() => setOpen(false)} />
    </div>
  )
}
