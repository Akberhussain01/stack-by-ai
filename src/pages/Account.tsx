import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  CalendarClock,
  Check,
  CreditCard,
  Crown,
  Heart,
  LogOut,
  MessagesSquare,
  ShieldCheck,
  UserRound,
} from 'lucide-react'
import type { FormEvent } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useData } from '@/contexts/DataContext'
import { useUserData } from '@/contexts/UserDataContext'
import { useToast } from '@/contexts/ToastContext'
import { useSeo } from '@/hooks/useSeo'
import { listSubscriptions, cancelSubscription } from '@/services/subscriptionService'
import { formatDate, daysUntil } from '@/utils/format'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { cn } from '@/utils/cn'

export function Account() {
  const { user, isPremium, refresh, logout, updateName } = useAuth()
  const { settings } = useData()
  const { data, assistantUsedToday, favorites } = useUserData()
  const { toast } = useToast()
  const navigate = useNavigate()
  const [name, setName] = useState(user?.name ?? '')
  const [confirmCancel, setConfirmCancel] = useState(false)

  useSeo({
    title: 'Account',
    description: 'Manage your Stack by AI profile, subscription and usage.',
    path: '/account',
  })

  if (!user) return null

  const subscriptions = listSubscriptions().filter((s) => s.userId === user.id)
  const active = subscriptions.find((s) => s.status === 'active')
  const renewsIn = active ? daysUntil(active.expiresAt) : 0

  const saveName = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      toast({ title: 'Name can’t be empty', tone: 'warning' })
      return
    }
    updateName(name.trim())
    toast({ title: 'Profile updated', tone: 'success' })
  }

  const doCancel = () => {
    cancelSubscription(user.id)
    refresh()
    setConfirmCancel(false)
    toast({
      title: 'Subscription cancelled',
      description: 'Your plan has been set to Free. Demo access ends immediately.',
      tone: 'default',
    })
  }

  return (
    <div className="wrap py-10 sm:py-14">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Settings</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Account</h1>
          <p className="mt-2 text-sm text-muted">{user.email}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className={cn('badge', isPremium ? 'badge-premium' : 'badge-free')}>
            {isPremium ? <><Crown size={11} /> Premium</> : 'Free plan'}
          </span>
          <Button to="/my-stack" variant="secondary" size="sm">My Stack</Button>
        </div>
      </header>

      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <section className="card p-6">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
            <UserRound size={15} className="text-accent-soft" /> Profile
          </h2>
          <form onSubmit={saveName} className="mt-4 space-y-3">
            <div>
              <label htmlFor="account-name" className="label">Name</label>
              <input
                id="account-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input"
                autoComplete="name"
              />
            </div>
            <div>
              <label htmlFor="account-email" className="label">Email</label>
              <input id="account-email" value={user.email} disabled className="input opacity-60" />
              <p className="mt-1 text-[10.5px] text-faint">Email changes require support in the demo.</p>
            </div>
            <Button type="submit" size="sm">Save profile</Button>
          </form>
        </section>

        <section className="card p-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
              <CreditCard size={15} className="text-accent-soft" /> Subscription
            </h2>
            {isPremium && <span className="badge badge-premium">Active</span>}
          </div>

          {isPremium && active ? (
            <div className="mt-4 space-y-2.5 text-[12.5px]">
              <div className="flex justify-between"><span className="text-faint">Plan</span><span className="text-muted">Stack Premium</span></div>
              <div className="flex justify-between"><span className="text-faint">Price</span><span className="text-muted">${settings.premiumPrice} / {settings.billingPeriod}</span></div>
              <div className="flex justify-between"><span className="text-faint">Provider</span><span className="text-muted">{active.provider} (demo)</span></div>
              <div className="flex justify-between"><span className="text-faint">Started</span><span className="text-muted">{formatDate(active.startedAt)}</span></div>
              <div className="flex justify-between">
                <span className="text-faint">Renews</span>
                <span className="inline-flex items-center gap-1 text-muted">
                  <CalendarClock size={12} /> {formatDate(active.expiresAt)}
                  <span className="text-faint">· {Math.max(0, renewsIn)}d</span>
                </span>
              </div>
              <div className="pt-2">
                <Button variant="ghost" size="sm" onClick={() => setConfirmCancel(true)}>
                  Cancel subscription
                </Button>
              </div>
            </div>
          ) : isPremium ? (
            <div className="mt-4">
              <p className="text-[12.5px] text-muted">
                Premium is active for this account. Subscription records from the demo checkout will
                appear here.
              </p>
            </div>
          ) : (
            <div className="mt-4">
              <p className="text-[12.5px] leading-relaxed text-muted">
                You’re on the Free plan. Upgrade for the full directory, unlimited Stack Assistant
                and advanced comparisons.
              </p>
              <Button to="/pricing" variant="premium" size="sm" className="mt-3">
                Upgrade for ${settings.premiumPrice} <ArrowRight size={13} />
              </Button>
            </div>
          )}

          <p className="mt-4 border-t border-line pt-3 text-[10.5px] leading-relaxed text-faint">
            Premium unlocks Stack by AI features only — not paid third-party AI subscriptions.
          </p>
        </section>

        <section className="card p-6">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
            <Heart size={15} className="text-accent-soft" /> Usage
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-3 text-center">
            <div className="rounded-xl border border-line bg-ink/[0.015] p-3">
              <p className="text-xl font-semibold text-ink">{favorites.length}</p>
              <p className="mt-0.5 text-[10.5px] text-faint">Saved tools</p>
            </div>
            <div className="rounded-xl border border-line bg-ink/[0.015] p-3">
              <p className="text-xl font-semibold text-ink">{data.comparisons.length}</p>
              <p className="mt-0.5 text-[10.5px] text-faint">Saved comparisons</p>
            </div>
            <div className="col-span-2 rounded-xl border border-line bg-ink/[0.015] p-3">
              <p className="flex items-center justify-center gap-1.5 text-sm font-medium text-ink">
                <MessagesSquare size={13} className="text-violet" />
                {isPremium ? 'Unlimited Stack Assistant' : `${assistantUsedToday} / ${settings.assistantDailyLimit} assistant searches today`}
              </p>
              {!isPremium && (
                <div className="progress-track mt-2">
                  <div
                    className="progress-fill"
                    style={{ width: `${Math.min(100, (assistantUsedToday / Math.max(1, settings.assistantDailyLimit)) * 100)}%` }}
                  />
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="card p-6">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
            <ShieldCheck size={15} className="text-accent-soft" /> Security & session
          </h2>
          <p className="mt-3 text-[12px] leading-relaxed text-muted">
            This preview uses local demo authentication. Passwords are salted and hashed locally —
            never stored in plain text — and production would use a server-side auth provider with
            secure sessions.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                logout()
                toast({ title: 'Signed out' })
                navigate('/')
              }}
            >
              <LogOut size={13} /> Sign out
            </Button>
            <Link to="/privacy" className="btn btn-ghost btn-sm">Privacy</Link>
          </div>
        </section>
      </div>

      {subscriptions.length > 0 && (
        <section className="mt-6 card p-6">
          <h2 className="text-sm font-semibold text-ink">Billing records (demo)</h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[520px] border-collapse text-left text-[12px]">
              <thead>
                <tr className="border-b border-line text-[10.5px] uppercase tracking-[0.1em] text-faint">
                  <th className="py-2 pr-3 font-semibold">Started</th>
                  <th className="py-2 pr-3 font-semibold">Provider</th>
                  <th className="py-2 pr-3 font-semibold">Amount</th>
                  <th className="py-2 pr-3 font-semibold">Expires</th>
                  <th className="py-2 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {subscriptions.map((s) => (
                  <tr key={s.id} className="border-b border-line last:border-0">
                    <td className="py-2.5 pr-3 text-muted">{formatDate(s.startedAt)}</td>
                    <td className="py-2.5 pr-3 text-muted">{s.provider}</td>
                    <td className="py-2.5 pr-3 text-muted">${(s.amountCents / 100).toFixed(2)}</td>
                    <td className="py-2.5 pr-3 text-muted">{formatDate(s.expiresAt)}</td>
                    <td className="py-2.5">
                      <span className={cn(
                        'badge',
                        s.status === 'active' ? 'badge-free' : 'badge-neutral',
                      )}>
                        {s.status === 'active' && <Check size={10} />} {s.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <Modal
        open={confirmCancel}
        onClose={() => setConfirmCancel(false)}
        title="Cancel Stack Premium?"
        description="The demo will switch your plan back to Free immediately. Premium features and premium-only tools will be locked."
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmCancel(false)}>Keep Premium</Button>
            <Button variant="danger" onClick={doCancel}>Cancel subscription</Button>
          </>
        }
      >
        <p className="text-[12.5px] leading-relaxed text-muted">
          You can re-subscribe at any time from the pricing page. No payment is involved in this
          demo environment.
        </p>
      </Modal>
    </div>
  )
}
