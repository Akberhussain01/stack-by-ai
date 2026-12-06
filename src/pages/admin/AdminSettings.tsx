import { useMemo, useState } from 'react'
import { History, Save, ShieldCheck } from 'lucide-react'
import { useData } from '@/contexts/DataContext'
import { useToast } from '@/contexts/ToastContext'
import { useSeo } from '@/hooks/useSeo'
import { getEvents, track } from '@/services/analyticsService'
import type { AppSettings } from '@/types'
import { AdminHeader } from '@/components/admin/AdminHeader'
import { Button } from '@/components/ui/Button'
import { Toggle } from '@/components/ui/Toggle'
import { EmptyState } from '@/components/ui/EmptyState'
import { formatDate } from '@/utils/format'

function NumberField({
  id,
  label,
  hint,
  value,
  min,
  max,
  step = 1,
  onChange,
  suffix,
}: {
  id: string
  label: string
  hint: string
  value: number
  min: number
  max: number
  step?: number
  onChange: (n: number) => void
  suffix?: string
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-[11.5px] font-medium text-ink">
        {label}
      </label>
      <div className="flex items-center gap-2">
        <input
          id={id}
          type="number"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => {
            const n = Number(e.target.value)
            if (!Number.isNaN(n)) onChange(Math.min(max, Math.max(min, n)))
          }}
          className="input !h-9 !w-28 !text-[13px]"
        />
        {suffix && <span className="text-[11px] text-faint">{suffix}</span>}
      </div>
      <p className="mt-1 text-[10.5px] leading-relaxed text-faint">{hint}</p>
    </div>
  )
}

export function AdminSettings() {
  const { settings, updateSettings } = useData()
  const { toast } = useToast()
  const [draft, setDraft] = useState<AppSettings>(settings)
  const [tick, setTick] = useState(0)

  useSeo({ title: 'Admin · Settings', description: 'Configure platform limits, pricing and redirects.', path: '/admin/settings' })

  const audit = useMemo(() => {
    void tick
    return getEvents()
      .filter((e) => e.type === 'admin_action')
      .slice(0, 8)
  }, [tick])

  const dirty = JSON.stringify(draft) !== JSON.stringify(settings)

  const set = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) =>
    setDraft((d) => ({ ...d, [key]: value }))

  const save = () => {
    updateSettings(draft)
    track('admin_action', { detail: 'Updated platform settings' })
    toast({ title: 'Settings saved', description: 'Changes apply immediately across the app.', tone: 'success' })
    setTick((t) => t + 1)
  }

  return (
    <div>
      <AdminHeader
        title="Settings"
        description="Platform configuration for limits, pricing and the outbound redirect. Stored locally for this demo."
        actions={
          <Button size="sm" onClick={save} disabled={!dirty}>
            <Save size={13} /> Save changes
          </Button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="card p-4 sm:p-5">
          <h2 className="text-sm font-semibold text-ink">Free plan limits</h2>
          <p className="mb-4 text-[11px] text-faint">How much a Free account can do before hitting an upgrade prompt.</p>
          <div className="space-y-4">
            <NumberField
              id="assistant-limit"
              label="Assistant searches per day"
              hint="Free users get this many Stack Assistant messages each day."
              value={draft.assistantDailyLimit}
              min={1}
              max={100}
              onChange={(n) => set('assistantDailyLimit', n)}
              suffix="messages / day"
            />
            <NumberField
              id="favorites-limit"
              label="Saved favorites"
              hint="Maximum tools a Free user can save. Premium is unlimited."
              value={draft.freeFavoritesLimit}
              min={1}
              max={100}
              onChange={(n) => set('freeFavoritesLimit', n)}
              suffix="tools"
            />
            <NumberField
              id="compare-limit"
              label="Comparison slots"
              hint="Maximum tools a Free user can compare at once. Premium allows 4."
              value={draft.freeCompareLimit}
              min={1}
              max={4}
              onChange={(n) => set('freeCompareLimit', n)}
              suffix="tools"
            />
          </div>
        </section>

        <section className="card p-4 sm:p-5">
          <h2 className="text-sm font-semibold text-ink">Premium pricing</h2>
          <p className="mb-4 text-[11px] text-faint">Displayed price for the Premium plan. Checkout is simulated in this demo.</p>
          <div className="space-y-4">
            <NumberField
              id="premium-price"
              label="Monthly price"
              hint="Premium never includes third-party subscriptions (e.g. ChatGPT Plus)."
              value={draft.premiumPrice}
              min={1}
              max={100}
              onChange={(n) => set('premiumPrice', n)}
              suffix="USD"
            />
            <div>
              <label htmlFor="billing-period" className="mb-1 block text-[11.5px] font-medium text-ink">
                Billing period
              </label>
              <select
                id="billing-period"
                value={draft.billingPeriod}
                onChange={(e) => set('billingPeriod', e.target.value as AppSettings['billingPeriod'])}
                className="input !h-9 !w-40 !text-[13px]"
              >
                <option value="month">Monthly</option>
                <option value="year">Yearly</option>
              </select>
              <p className="mt-1 text-[10.5px] text-faint">
                Yearly demo subscriptions expire one year after activation.
              </p>
            </div>
            <div className="rounded-xl border border-line bg-ink/[0.02] p-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-faint">Displayed price</p>
              <p className="mt-1 text-lg font-semibold text-ink">
                ${draft.premiumPrice}
                <span className="text-[11px] font-normal text-muted"> / {draft.billingPeriod}</span>
              </p>
            </div>
          </div>
        </section>

        <section className="card p-4 sm:p-5">
          <h2 className="text-sm font-semibold text-ink">Outbound redirect</h2>
          <p className="mb-4 text-[11px] text-faint">
            The /go/:slug page always discloses that the user is leaving Stack by AI.
          </p>
          <div className="flex items-start justify-between gap-4 rounded-xl border border-line p-3">
            <div>
              <p className="text-[12px] font-medium text-ink">Show leaving notice</p>
              <p className="mt-0.5 text-[10.5px] leading-relaxed text-faint">
                When disabled, visitors are sent straight to the destination. Affiliate links are
                still disclosed on tool pages.
              </p>
            </div>
            <Toggle
              checked={draft.redirectEnabled}
              onChange={(v) => set('redirectEnabled', v)}
              label="Show leaving notice"
            />
          </div>
          <div className="mt-4">
            <NumberField
              id="redirect-countdown"
              label="Notice countdown"
              hint="Seconds before the automatic redirect fires. 0 disables the countdown."
              value={draft.redirectCountdown}
              min={0}
              max={15}
              onChange={(n) => set('redirectCountdown', n)}
              suffix="seconds"
            />
          </div>
        </section>

        <section className="card p-4 sm:p-5">
          <div className="mb-4 flex items-center gap-2">
            <History size={14} className="text-faint" />
            <h2 className="text-sm font-semibold text-ink">Admin audit log</h2>
          </div>
          {audit.length === 0 ? (
            <EmptyState
              compact
              icon={History}
              title="No admin actions yet"
              description="Tool, category, collection, user and setting changes are logged here."
            />
          ) : (
            <ul className="divide-y divide-line">
              {audit.map((e) => (
                <li key={e.id} className="py-2 first:pt-0 last:pb-0">
                  <p className="text-[11.5px] text-muted">{e.detail ?? 'Admin action'}</p>
                  <p className="mt-0.5 text-[10px] text-faint">{formatDate(e.ts)}</p>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-3 flex items-start gap-1.5 text-[10px] leading-relaxed text-faint">
            <ShieldCheck size={12} className="mt-0.5 shrink-0" />
            Production audit logs must record actor, action, resource and timestamp on the server,
            and cannot be edited by clients.
          </p>
        </section>
      </div>

      <div className="sticky bottom-3 mt-4 flex justify-end">
        <div className="flex items-center gap-2 rounded-xl border border-line bg-panel/90 p-2 shadow-lg backdrop-blur-2xl">
          {dirty ? (
            <span className="px-2 text-[10.5px] text-warn">Unsaved changes</span>
          ) : (
            <span className="px-2 text-[10.5px] text-faint">All changes saved</span>
          )}
          <Button variant="ghost" size="sm" onClick={() => setDraft(settings)} disabled={!dirty}>
            Reset
          </Button>
          <Button size="sm" onClick={save} disabled={!dirty}>
            <Save size={13} /> Save
          </Button>
        </div>
      </div>
    </div>
  )
}
