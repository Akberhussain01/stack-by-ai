import type { SessionUser, Subscription } from '@/types'
import { read, uid, write } from './storage'
import { getSettings } from './settingsService'
import { setPlan } from './authService'
import { track } from './analyticsService'

const KEY = 'sba.subscriptions'

export function listSubscriptions(): Subscription[] {
  return read<Subscription[]>(KEY, []).sort(
    (a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime(),
  )
}

export function activeSubscriptionFor(userId: string): Subscription | null {
  return (
    listSubscriptions().find(
      (s) => s.userId === userId && s.status === 'active' && new Date(s.expiresAt) > new Date(),
    ) ?? null
  )
}

/**
 * Demo checkout. No payment is processed and no card data is collected.
 * In production the subscription record and Premium status must be verified
 * server-side against the payment provider (Stripe / Razorpay / PayPal).
 */
export async function activatePremium(user: SessionUser, provider: string): Promise<Subscription> {
  await new Promise((r) => setTimeout(r, 1200))
  const settings = getSettings()
  const started = new Date()
  const expires = new Date(started)
  if (settings.billingPeriod === 'year') expires.setFullYear(expires.getFullYear() + 1)
  else expires.setMonth(expires.getMonth() + 1)

  const subscription: Subscription = {
    id: uid('sub_'),
    userId: user.id,
    userName: user.name,
    plan: 'premium',
    status: 'active',
    provider,
    subscriptionId: uid('demo_'),
    startedAt: started.toISOString(),
    expiresAt: expires.toISOString(),
    amountCents: settings.premiumPrice * 100,
    currency: 'USD',
  }
  write(KEY, [subscription, ...listSubscriptions()])
  setPlan(user.id, 'premium')
  track('premium_conversion', { detail: provider })
  return subscription
}

export function cancelSubscription(userId: string): void {
  const next = listSubscriptions().map((s) =>
    s.userId === userId && s.status === 'active' ? { ...s, status: 'canceled' as const } : s,
  )
  write(KEY, next)
  setPlan(userId, 'free')
}
