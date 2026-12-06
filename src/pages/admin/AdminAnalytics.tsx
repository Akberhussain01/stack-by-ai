import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Activity, BarChart3, Compass, MousePointerClick, RefreshCw, Search, Sparkles, Star } from 'lucide-react'
import { useData } from '@/contexts/DataContext'
import { useSeo } from '@/hooks/useSeo'
import {
  countEvents,
  eventsByDay,
  getEvents,
  topQueries,
  topTools,
} from '@/services/analyticsService'
import type { EventType } from '@/types'
import { AdminHeader } from '@/components/admin/AdminHeader'
import { BarChart, StatCard } from '@/components/ui/Charts'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { formatDate } from '@/utils/format'

const TYPE_LABELS: Record<EventType, string> = {
  tool_view: 'Tool views',
  tool_click: 'Outbound clicks',
  search: 'Searches',
  assistant: 'Assistant asks',
  favorite_add: 'Saves',
  favorite_remove: 'Unsaves',
  compare_add: 'Compare adds',
  premium_conversion: 'Premium conversions',
  affiliate_click: 'Affiliate clicks',
  sponsored_click: 'Sponsored clicks',
  review_add: 'Reviews written',
  admin_action: 'Admin actions',
  signup: 'Signups',
  login: 'Logins',
  finder_complete: 'Finder completions',
}

const BREAKDOWN: EventType[] = [
  'search',
  'assistant',
  'tool_view',
  'tool_click',
  'compare_add',
  'favorite_add',
  'premium_conversion',
  'finder_complete',
  'review_add',
  'signup',
  'login',
]

export function AdminAnalytics() {
  const { getTool } = useData()
  const [tick, setTick] = useState(0)
  const [range, setRange] = useState<7 | 14>(14)

  useSeo({ title: 'Admin · Analytics', description: 'Event analytics for the demo workspace.', path: '/admin/analytics' })

  const snapshot = useMemo(() => {
    void tick
    return {
      days: eventsByDay(range),
      total: getEvents().length,
      counts: Object.fromEntries(BREAKDOWN.map((t) => [t, countEvents(t)])) as Record<EventType, number>,
      queries: topQueries(8),
      tools: topTools(8),
      recent: getEvents().slice(0, 8),
    }
  }, [tick, range])

  const conversionRate =
    snapshot.counts.tool_view > 0
      ? ((snapshot.counts.premium_conversion / snapshot.counts.tool_view) * 100).toFixed(2)
      : '0.00'

  return (
    <div>
      <AdminHeader
        title="Analytics"
        description="Events are tracked in this browser only (capped at 800). In production these would flow into a server-side analytics pipeline."
        actions={
          <Button variant="secondary" size="sm" onClick={() => setTick((t) => t + 1)}>
            <RefreshCw size={13} /> Refresh
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard label="Total events" value={snapshot.total} icon={<Activity size={15} />} />
        <StatCard label="Searches" value={snapshot.counts.search} icon={<Search size={15} />} />
        <StatCard label="Assistant asks" value={snapshot.counts.assistant} icon={<Sparkles size={15} />} />
        <StatCard
          label="Premium conversions"
          value={snapshot.counts.premium_conversion}
          hint={`${conversionRate}% of tool views`}
          icon={<Star size={15} />}
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <section className="card p-4">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-ink">Activity</h2>
              <p className="text-[11px] text-faint">All tracked events per day</p>
            </div>
            <div className="inline-flex rounded-lg border border-line p-0.5" role="group" aria-label="Date range">
              {([7, 14] as const).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRange(n)}
                  className={
                    range === n
                      ? 'rounded-md bg-ink/10 px-2.5 py-1 text-[10.5px] font-medium text-ink'
                      : 'rounded-md px-2.5 py-1 text-[10.5px] text-faint hover:text-ink'
                  }
                >
                  {n}d
                </button>
              ))}
            </div>
          </div>
          <BarChart
            data={snapshot.days.map((d) => ({
              label: d.date.slice(5).replace('-', '/'),
              value: d.count,
            }))}
            height={170}
          />
        </section>

        <section className="card p-4">
          <h2 className="text-sm font-semibold text-ink">Event breakdown</h2>
          <p className="mb-3 text-[11px] text-faint">Since this browser was first used</p>
          <ul className="space-y-2">
            {BREAKDOWN.map((type) => (
              <li key={type} className="flex items-center justify-between gap-3 text-[12px]">
                <span className="text-muted">{TYPE_LABELS[type]}</span>
                <span className="font-medium tabular-nums text-ink">{snapshot.counts[type]}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className="card p-4">
          <div className="mb-3 flex items-center gap-2">
            <Search size={14} className="text-faint" />
            <h2 className="text-sm font-semibold text-ink">Top search queries</h2>
          </div>
          {snapshot.queries.length === 0 ? (
            <p className="py-6 text-center text-[11.5px] text-faint">No searches tracked yet.</p>
          ) : (
            <ol className="space-y-1.5">
              {snapshot.queries.map((q, i) => (
                <li key={q.query} className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 hover:bg-ink/[0.02]">
                  <span className="w-4 text-[10px] text-faint">{i + 1}</span>
                  <span className="min-w-0 flex-1 truncate text-[12px] text-muted">{q.query}</span>
                  <span className="text-[10.5px] tabular-nums text-faint">{q.count}×</span>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section className="card p-4">
          <div className="mb-3 flex items-center gap-2">
            <MousePointerClick size={14} className="text-faint" />
            <h2 className="text-sm font-semibold text-ink">Most engaged tools</h2>
          </div>
          {snapshot.tools.length === 0 ? (
            <p className="py-6 text-center text-[11.5px] text-faint">No tool interactions tracked yet.</p>
          ) : (
            <ol className="space-y-1.5">
              {snapshot.tools.map((t, i) => {
                const tool = getTool(t.slug)
                return (
                  <li key={t.slug} className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 hover:bg-ink/[0.02]">
                    <span className="w-4 text-[10px] text-faint">{i + 1}</span>
                    <Link to={`/ai/${t.slug}`} className="min-w-0 flex-1 truncate text-[12px] text-muted hover:text-ink">
                      {tool?.name ?? t.slug}
                    </Link>
                    <span className="text-[10.5px] tabular-nums text-faint">{t.count}×</span>
                  </li>
                )
              })}
            </ol>
          )}
        </section>
      </div>

      <section className="mt-4 card overflow-hidden">
        <div className="flex items-center gap-2 border-b border-line px-4 py-3">
          <Compass size={14} className="text-faint" />
          <h2 className="text-sm font-semibold text-ink">Recent activity</h2>
        </div>
        {snapshot.recent.length === 0 ? (
          <div className="p-6">
            <EmptyState compact icon={BarChart3} title="No events yet" description="Browse, search or ask the assistant to generate events." />
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {snapshot.recent.map((e) => (
              <li key={e.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5 text-[11.5px]">
                <span className="rounded-md border border-line bg-ink/[0.03] px-1.5 py-0.5 text-[10px] text-muted">
                  {TYPE_LABELS[e.type]}
                </span>
                <span className="min-w-0 flex-1 truncate text-muted">
                  {e.query ?? (e.toolSlug ? getTool(e.toolSlug)?.name ?? e.toolSlug : '')}
                  {e.detail && <span className="text-faint"> — {e.detail}</span>}
                </span>
                <span className="text-[10px] text-faint">{formatDate(e.ts)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
