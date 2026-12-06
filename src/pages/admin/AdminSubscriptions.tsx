import { useMemo, useState } from 'react'
import { CreditCard, RefreshCw } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/contexts/ToastContext'
import { useSeo } from '@/hooks/useSeo'
import { cancelSubscription, listSubscriptions } from '@/services/subscriptionService'
import { track } from '@/services/analyticsService'
import { AdminHeader } from '@/components/admin/AdminHeader'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { EmptyState } from '@/components/ui/EmptyState'
import { StatCard } from '@/components/ui/Charts'
import { formatDate } from '@/utils/format'
import { cn } from '@/utils/cn'

export function AdminSubscriptions() {
  const { refresh } = useAuth()
  const { toast } = useToast()
  const [tick, setTick] = useState(0)
  const [canceling, setCanceling] = useState<{ userId: string; name: string } | null>(null)

  useSeo({ title: 'Admin · Subscriptions', description: 'View demo subscriptions and revenue.', path: '/admin/subscriptions' })

  const { subs, active, revenue } = useMemo(() => {
    void tick
    const all = listSubscriptions()
    return {
      subs: all,
      active: all.filter((s) => s.status === 'active'),
      revenue: all.filter((s) => s.status === 'active').reduce((sum, s) => sum + s.amountCents, 0) / 100,
    }
  }, [tick])

  const confirmCancel = () => {
    if (!canceling) return
    cancelSubscription(canceling.userId)
    track('admin_action', { detail: `Cancelled subscription for ${canceling.name}` })
    toast({ title: 'Subscription cancelled', description: canceling.name, tone: 'default' })
    refresh()
    setTick((t) => t + 1)
    setCanceling(null)
  }

  return (
    <div>
      <AdminHeader
        title="Subscriptions"
        description="Demo subscription records created by the simulated checkout. No real payments are processed."
        actions={<Button variant="secondary" size="sm" onClick={() => setTick((t) => t + 1)}><RefreshCw size={13} /> Refresh</Button>}
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard label="Total subscriptions" value={subs.length} icon={<CreditCard size={15} />} />
        <StatCard label="Active" value={active.length} />
        <StatCard label="Cancelled" value={subs.filter((s) => s.status === 'canceled').length} />
        <StatCard label="Active MRR (demo)" value={`$${revenue.toFixed(0)}`} hint="1-month equivalent" />
      </div>

      <div className="mt-4 card overflow-hidden">
        {subs.length === 0 ? (
          <div className="p-6">
            <EmptyState
              compact
              icon={CreditCard}
              title="No subscriptions yet"
              description="Upgrade from the pricing page using a demo account to create a subscription record."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-line bg-ink/[0.02] text-[10px] uppercase tracking-[0.1em] text-faint">
                  <th className="px-4 py-2.5 font-semibold">User</th>
                  <th className="px-3 py-2.5 font-semibold">Provider</th>
                  <th className="px-3 py-2.5 font-semibold">Amount</th>
                  <th className="px-3 py-2.5 font-semibold">Started</th>
                  <th className="px-3 py-2.5 font-semibold">Expires</th>
                  <th className="px-3 py-2.5 font-semibold">Status</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {subs.map((s) => (
                  <tr key={s.id} className="border-b border-line last:border-0 hover:bg-ink/[0.015]">
                    <td className="px-4 py-3">
                      <p className="font-medium text-ink">{s.userName}</p>
                      <p className="text-[10.5px] text-faint">{s.subscriptionId}</p>
                    </td>
                    <td className="px-3 py-3 text-muted">{s.provider} <span className="text-faint">(demo)</span></td>
                    <td className="px-3 py-3 text-muted">${(s.amountCents / 100).toFixed(2)}</td>
                    <td className="px-3 py-3 text-[11px] text-muted">{formatDate(s.startedAt)}</td>
                    <td className="px-3 py-3 text-[11px] text-muted">{formatDate(s.expiresAt)}</td>
                    <td className="px-3 py-3">
                      <span className={cn('badge', s.status === 'active' ? 'badge-free' : 'badge-neutral')}>{s.status}</span>
                    </td>
                    <td className="px-3 py-3 text-right">
                      {s.status === 'active' ? (
                        <button
                          type="button"
                          onClick={() => setCanceling({ userId: s.userId, name: s.userName })}
                          className="rounded-lg border border-line px-2 py-1 text-[10.5px] text-faint transition-colors hover:border-danger/40 hover:text-danger"
                        >
                          Cancel
                        </button>
                      ) : (
                        <span className="text-[10.5px] text-faint">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="mt-3 text-[10.5px] leading-relaxed text-faint">
        In production, subscription state must be derived from signed webhooks verified on the
        server, never from client-side data. Card data is never stored by Stack by AI.
      </p>

      <Modal
        open={Boolean(canceling)}
        onClose={() => setCanceling(null)}
        title="Cancel this subscription?"
        footer={
          <>
            <Button variant="ghost" onClick={() => setCanceling(null)}>Keep active</Button>
            <Button variant="danger" onClick={confirmCancel}>Cancel subscription</Button>
          </>
        }
      >
        <p className="text-[12.5px] leading-relaxed text-muted">
          {canceling?.name} will be switched back to the Free plan immediately in this demo.
        </p>
      </Modal>
    </div>
  )
}
