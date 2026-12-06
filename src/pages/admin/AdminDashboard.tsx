import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowUpRight,
  BarChart3,
  CreditCard,
  DollarSign,
  Eye,
  MessageSquare,
  MousePointerClick,
  RefreshCw,
  Search,
  Sparkles,
  Users,
  Wrench,
} from 'lucide-react'
import { useData } from '@/contexts/DataContext'
import { useSeo } from '@/hooks/useSeo'
import {
  countEvents,
  eventsByDay,
  getEvents,
  topQueries,
  topTools,
} from '@/services/analyticsService'
import { listSubscriptions } from '@/services/subscriptionService'
import { listUsers } from '@/services/authService'
import { AdminHeader } from '@/components/admin/AdminHeader'
import { BarChart, StatCard } from '@/components/ui/Charts'
import { Button } from '@/components/ui/Button'
import { formatNumber } from '@/utils/format'
import { cn } from '@/utils/cn'

const TYPE_LABELS: Record<string, string> = {
  tool_view: 'Tool view',
  tool_click: 'Tool click',
  search: 'Search',
  assistant: 'Assistant',
  premium_conversion: 'Premium conversion',
  affiliate_click: 'Affiliate click',
  sponsored_click: 'Sponsored click',
  favorite_add: 'Favorite',
  review_add: 'Review',
  signup: 'Sign up',
  login: 'Sign in',
  admin_action: 'Admin action',
}

export function AdminDashboard() {
  const { tools } = useData()
  const [refreshKey, setRefreshKey] = useState(0)
  useSeo({ title: 'Admin dashboard', description: 'Platform overview.', path: '/admin' })

  const snapshot = useMemo(() => {
    void refreshKey
    const users = listUsers()
    const subs = listSubscriptions()
    const events = getEvents()
    const activeSubs = subs.filter((s) => s.status === 'active')
    return {
      users,
      premiumUsers: users.filter((u) => u.plan === 'premium').length,
      revenue: activeSubs.reduce((sum, s) => sum + s.amountCents, 0) / 100,
      activeSubs: activeSubs.length,
      events,
      views: countEvents('tool_view'),
      clicks: countEvents('tool_click') + countEvents('affiliate_click') + countEvents('sponsored_click'),
      searches: countEvents('search'),
      assistant: countEvents('assistant'),
      conversions: countEvents('premium_conversion'),
      chart: eventsByDay(7).map((d) => ({ label: d.date.slice(5), value: d.count })),
      queries: topQueries(5),
      top: topTools(5),
      recent: events.slice(0, 8),
    }
  }, [refreshKey])

  return (
    <div>
      <AdminHeader
        title="Dashboard"
        description="A live snapshot from this browser’s demo analytics. Data is local to this preview."
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={() => setRefreshKey((k) => k + 1)}>
              <RefreshCw size={13} /> Refresh
            </Button>
            <Button to="/admin/tools" size="sm">
              <Wrench size={13} /> Manage tools
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard label="Total users" value={formatNumber(snapshot.users.length)} icon={<Users size={15} />} hint={`${snapshot.premiumUsers} premium`} />
        <StatCard label="AI tools" value={tools.length} icon={<Wrench size={15} />} hint={`${tools.filter((t) => t.premiumOnly).length} premium-only`} />
        <StatCard label="Tool views" value={formatNumber(snapshot.views)} icon={<Eye size={15} />} hint={`${formatNumber(snapshot.clicks)} outbound clicks`} />
        <StatCard label="Revenue (demo)" value={`$${snapshot.revenue.toFixed(0)}`} icon={<DollarSign size={15} />} hint={`${snapshot.activeSubs} active subscriptions`} />
        <StatCard label="Searches" value={formatNumber(snapshot.searches)} icon={<Search size={15} />} />
        <StatCard label="Assistant requests" value={formatNumber(snapshot.assistant)} icon={<Sparkles size={15} />} />
        <StatCard label="Premium conversions" value={formatNumber(snapshot.conversions)} icon={<CreditCard size={15} />} hint="Demo checkouts" />
        <StatCard label="Outbound clicks" value={formatNumber(snapshot.clicks)} icon={<MousePointerClick size={15} />} hint="Visit prompts" />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
              <BarChart3 size={15} className="text-accent-soft" /> Events · last 7 days
            </h2>
            <Link to="/admin/analytics" className="text-[11px] text-muted hover:text-ink">
              Full analytics →
            </Link>
          </div>
          <div className="mt-4">
            <BarChart data={snapshot.chart} height={170} />
          </div>
          <p className="mt-3 text-[10.5px] text-faint">
            Local demo analytics only — production would aggregate server-side.
          </p>
        </div>

        <div className="card p-5">
          <h2 className="text-sm font-semibold text-ink">Most searched</h2>
          {snapshot.queries.length === 0 ? (
            <p className="mt-2 text-[12px] text-muted">No searches recorded yet in this browser.</p>
          ) : (
            <ol className="mt-3 space-y-2">
              {snapshot.queries.map((q, i) => (
                <li key={q.query} className="flex items-center gap-2 text-[12.5px]">
                  <span className="w-4 text-[10px] text-faint">{i + 1}</span>
                  <Link to={`/search?q=${encodeURIComponent(q.query)}`} className="min-w-0 flex-1 truncate text-muted hover:text-ink">
                    {q.query}
                  </Link>
                  <span className="text-[10.5px] text-faint">{q.count}</span>
                </li>
              ))}
            </ol>
          )}
          <h2 className="mt-5 text-sm font-semibold text-ink">Top tools</h2>
          {snapshot.top.length === 0 ? (
            <p className="mt-2 text-[12px] text-muted">No tool activity yet.</p>
          ) : (
            <ol className="mt-3 space-y-2">
              {snapshot.top.map((t, i) => {
                const tool = tools.find((x) => x.slug === t.slug)
                return (
                  <li key={t.slug} className="flex items-center gap-2 text-[12.5px]">
                    <span className="w-4 text-[10px] text-faint">{i + 1}</span>
                    <Link to={`/ai/${t.slug}`} className="min-w-0 flex-1 truncate text-muted hover:text-ink">
                      {tool?.name ?? t.slug}
                    </Link>
                    <span className="text-[10.5px] text-faint">{t.count}</span>
                  </li>
                )
              })}
            </ol>
          )}
        </div>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ink">Recent activity</h2>
            <Link to="/admin/users" className="text-[11px] text-muted hover:text-ink">Users →</Link>
          </div>
          {snapshot.recent.length === 0 ? (
            <p className="mt-2 text-[12px] text-muted">Activity will appear as visitors use the site.</p>
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {snapshot.recent.map((e) => (
                <li key={e.id} className="flex items-center gap-3 py-2 text-[12px]">
                  <span className="w-28 shrink-0 text-muted">{TYPE_LABELS[e.type] ?? e.type}</span>
                  <span className="min-w-0 flex-1 truncate text-faint">
                    {e.query ?? e.toolSlug ?? e.detail ?? '—'}
                  </span>
                  <span className="shrink-0 text-[10px] text-faint">
                    {new Date(e.ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card p-5">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
            <MessageSquare size={15} className="text-accent-soft" /> Quick actions
          </h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {[
              { to: '/admin/tools', label: 'Add or edit AI tools' },
              { to: '/admin/categories', label: 'Manage categories' },
              { to: '/admin/collections', label: 'Curate collections' },
              { to: '/admin/reviews', label: 'Moderate reviews' },
              { to: '/admin/settings', label: 'Limits & pricing' },
              { to: '/admin/subscriptions', label: 'Subscriptions' },
            ].map((a) => (
              <Link
                key={a.to}
                to={a.to}
                className={cn(
                  'flex items-center justify-between gap-2 rounded-xl border border-line bg-ink/[0.015] px-3 py-2.5 text-[12.5px] text-muted',
                  'transition-colors hover:border-line-strong hover:text-ink',
                )}
              >
                {a.label} <ArrowUpRight size={12} />
              </Link>
            ))}
          </div>
          <p className="mt-4 rounded-lg border border-line bg-ink/[0.015] p-3 text-[10.5px] leading-relaxed text-faint">
            Admin pages are protected by route guards for UX. In production, every admin mutation
            must be independently authorized on the server and written to an audit log.
          </p>
        </div>
      </div>
    </div>
  )
}
