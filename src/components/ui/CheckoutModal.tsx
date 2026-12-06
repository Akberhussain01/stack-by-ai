import { useState } from 'react'
import { Check, CreditCard, Loader2, ShieldCheck, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Modal } from './Modal'
import { Button } from './Button'
import { useAuth } from '@/contexts/AuthContext'
import { useData } from '@/contexts/DataContext'
import { useToast } from '@/contexts/ToastContext'
import { activatePremium } from '@/services/subscriptionService'
import { cn } from '@/utils/cn'

const PROVIDERS = [
  { id: 'Stripe', label: 'Stripe', hint: 'Cards, Apple Pay, Google Pay' },
  { id: 'Razorpay', label: 'Razorpay', hint: 'Cards, UPI, netbanking' },
  { id: 'PayPal', label: 'PayPal', hint: 'PayPal balance or linked account' },
]

export function CheckoutModal({
  open,
  onClose,
  onActivated,
}: {
  open: boolean
  onClose: () => void
  onActivated?: () => void
}) {
  const { user, isAuthenticated, refresh } = useAuth()
  const { settings } = useData()
  const { toast } = useToast()
  const [provider, setProvider] = useState('Stripe')
  const [stage, setStage] = useState<'choose' | 'processing' | 'success'>('choose')
  const [error, setError] = useState('')

  const close = () => {
    onClose()
    window.setTimeout(() => {
      setStage('choose')
      setError('')
    }, 200)
  }

  const confirm = async () => {
    if (!user) return
    setError('')
    setStage('processing')
    try {
      await activatePremium(user, provider)
      refresh()
      setStage('success')
      toast({
        tone: 'premium',
        title: 'Welcome to Stack Premium 🎉',
        description: 'Unlimited Stack Assistant, the full directory and premium features are unlocked.',
      })
      onActivated?.()
    } catch {
      setStage('choose')
      setError('We couldn’t complete the demo checkout. Please try again.')
    }
  }

  const priceLabel = `$${settings.premiumPrice}`
  const periodLabel = settings.billingPeriod === 'year' ? 'year' : 'month'

  return (
    <Modal
      open={open}
      onClose={close}
      title={stage === 'success' ? 'Premium activated' : 'Stack Premium checkout'}
      description={
        stage === 'success'
          ? undefined
          : 'Demo checkout — no real payment is processed and no card details are collected.'
      }
      footer={
        stage === 'success' ? (
          <Button onClick={close}>Start exploring</Button>
        ) : stage === 'processing' ? null : (
          <>
            <Button variant="ghost" onClick={close}>
              Cancel
            </Button>
            <Button variant="premium" onClick={confirm} loading={false} disabled={!isAuthenticated}>
              Pay {priceLabel} · demo
            </Button>
          </>
        )
      }
    >
      {stage === 'success' && (
        <div className="py-2 text-center">
          <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-violet/30 bg-violet/10 text-violet">
            <Sparkles size={26} />
          </span>
          <h3 className="text-lg font-semibold text-ink">Welcome to Stack Premium!</h3>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted">
            Your full AI stack is unlocked — unlimited Stack Assistant, advanced comparisons and
            premium collections.
          </p>
          <div className="mx-auto mt-5 max-w-sm rounded-xl border border-line bg-ink/[0.02] p-4 text-left text-xs text-muted">
            <p className="flex items-center gap-2">
              <Check size={13} className="text-success" /> Plan: Premium · {priceLabel}/{periodLabel}
            </p>
            <p className="mt-2 flex items-center gap-2">
              <Check size={13} className="text-success" /> Provider: {provider} (demo)
            </p>
            <p className="mt-2 leading-relaxed text-faint">
              Stack Premium unlocks Stack by AI features only. It does not include paid subscriptions
              to third-party AI services such as ChatGPT Plus or Midjourney.
            </p>
          </div>
        </div>
      )}

      {stage === 'processing' && (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <Loader2 size={28} className="animate-spin text-accent" />
          <p className="mt-4 text-sm font-medium text-ink">Verifying demo payment…</p>
          <p className="mt-1 text-xs text-muted">Contacting {provider} sandbox</p>
        </div>
      )}

      {stage === 'choose' && (
        <div className="space-y-5">
          {!isAuthenticated && (
            <div className="rounded-xl border border-accent/25 bg-accent/[0.06] p-4 text-sm text-muted">
              <p className="font-medium text-ink">Sign in to continue</p>
              <p className="mt-1 text-xs">
                A subscription is tied to your account. You can use the demo accounts on the sign-in
                page.
              </p>
              <Link
                to="/login?next=/pricing"
                className="link mt-3 inline-block text-xs font-medium"
                onClick={close}
              >
                Go to sign in →
              </Link>
            </div>
          )}

          <div className="flex items-center justify-between rounded-xl border border-line bg-ink/[0.02] p-4">
            <div>
              <p className="text-sm font-semibold text-ink">Stack Premium</p>
              <p className="mt-0.5 text-xs text-muted">Full directory · unlimited assistant</p>
            </div>
            <p className="text-xl font-semibold text-ink">
              {priceLabel}
              <span className="text-xs font-normal text-muted">/{periodLabel}</span>
            </p>
          </div>

          <div>
            <p className="label">Payment provider</p>
            <div className="space-y-2">
              {PROVIDERS.map((p) => (
                <label
                  key={p.id}
                  className={cn(
                    'flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition-colors',
                    provider === p.id
                      ? 'border-accent/50 bg-accent/[0.07]'
                      : 'border-line hover:border-line-strong',
                  )}
                >
                  <input
                    type="radio"
                    name="provider"
                    value={p.id}
                    checked={provider === p.id}
                    onChange={() => setProvider(p.id)}
                    className="accent-[#3d7eff]"
                  />
                  <CreditCard size={16} className="text-muted" aria-hidden="true" />
                  <span className="flex-1">
                    <span className="block text-sm font-medium text-ink">{p.label}</span>
                    <span className="block text-[11px] text-faint">{p.hint}</span>
                  </span>
                </label>
              ))}
            </div>
          </div>

          {error && <p className="text-xs text-danger">{error}</p>}

          <div className="rounded-xl border border-line bg-ink/[0.015] p-4 text-[11px] leading-relaxed text-faint">
            <p className="flex items-center gap-1.5 text-muted">
              <ShieldCheck size={13} /> Demo environment
            </p>
            <p className="mt-1.5">
              This preview simulates a checkout. No real charge occurs and card data is never
              collected or stored. In production, Premium status is verified by the payment provider
              on the server before features unlock.
            </p>
          </div>
        </div>
      )}
    </Modal>
  )
}
