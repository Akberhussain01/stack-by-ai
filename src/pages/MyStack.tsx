import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Clock,
  Crown,
  Heart,
  MessagesSquare,
  RotateCcw,
  Scale,
  Sparkles,
  Trash2,
  User,
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { useData } from '@/contexts/DataContext'
import { useUserData } from '@/contexts/UserDataContext'
import { useToast } from '@/contexts/ToastContext'
import { useSeo } from '@/hooks/useSeo'
import { formatDate } from '@/utils/format'
import { ToolGrid } from '@/components/tools/ToolGrid'
import { ToolLogo } from '@/components/ui/ToolLogo'
import { Button } from '@/components/ui/Button'
import { PricingBadge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { cn } from '@/utils/cn'

type Tab = 'overview' | 'favorites' | 'recent' | 'comparisons' | 'assistant'

const TABS: { id: Tab; label: string; icon: typeof Heart }[] = [
  { id: 'overview', label: 'Overview', icon: Sparkles },
  { id: 'favorites', label: 'Favorites', icon: Heart },
  { id: 'recent', label: 'Recently viewed', icon: Clock },
  { id: 'comparisons', label: 'Comparisons', icon: Scale },
  { id: 'assistant', label: 'Assistant history', icon: MessagesSquare },
]

export function MyStack() {
  const { user, isPremium } = useAuth()
  const { tools, settings } = useData()
  const {
    data,
    favorites,
    compare,
    assistantUsedToday,
    clearRecent,
    removeComparison,
    clearCompare,
  } = useUserData()
  const { toast } = useToast()
  const navigate = useNavigate()
  const [tab, setTab] = useState<Tab>('overview')

  useSeo({
    title: 'My Stack',
    description: 'Your saved AI tools, recent views, comparisons and assistant history.',
    path: '/my-stack',
  })

  const savedTools = favorites.map((s) => tools.find((t) => t.slug === s)).filter((t): t is NonNullable<typeof t> => Boolean(t))
  const recentTools = data.recent
    .map((r) => ({ tool: tools.find((t) => t.slug === r.slug), ts: r.ts }))
    .filter((x): x is { tool: NonNullable<typeof x.tool>; ts: string } => Boolean(x.tool))

  const recommendations = useMemo(() => {
    const favCats = new Set(savedTools.flatMap((t) => t.categories))
    const pool = tools.filter((t) => !favorites.includes(t.slug) && (!t.premiumOnly || isPremium))
    const scored = pool
      .map((t) => ({
        tool: t,
        score: t.rating + (t.categories.some((c) => favCats.has(c)) ? 2 : 0) + (t.trending ? 0.5 : 0),
      }))
      .sort((a, b) => b.score - a.score)
    return scored.slice(0, 3).map((s) => s.tool)
  }, [tools, savedTools, favorites, isPremium])

  const stats = [
    { label: 'Saved tools', value: savedTools.length, sub: isPremium ? 'Unlimited' : `of ${settings.freeFavoritesLimit} on Free` },
    { label: 'Recently viewed', value: recentTools.length, sub: 'Last 12 tools' },
    { label: 'Saved comparisons', value: data.comparisons.length, sub: 'Reusable lists' },
    {
      label: 'Assistant today',
      value: isPremium ? '∞' : `${assistantUsedToday}/${settings.assistantDailyLimit}`,
      sub: isPremium ? 'Unlimited' : 'Daily free limit',
    },
  ]

  const askAgain = (q: string) => navigate(`/assistant?q=${encodeURIComponent(q)}`)

  return (
    <div className="wrap py-10 sm:py-14">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Account</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">My Stack</h1>
          <p className="mt-2 text-sm text-muted">
            Welcome back{user ? `, ${user.name.split(' ')[0]}` : ''}. Everything you save is kept with
            your account on this device.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className={cn('badge', isPremium ? 'badge-premium' : 'badge-free')}>
            {isPremium ? <><Crown size={11} /> Premium</> : 'Free plan'}
          </span>
          {!isPremium ? (
            <Button to="/pricing" variant="premium" size="sm">
              Upgrade for ${settings.premiumPrice}
            </Button>
          ) : (
            <Button to="/account" variant="secondary" size="sm">
              Manage subscription
            </Button>
          )}
        </div>
      </header>

      <div className="mt-8 grid gap-6 lg:grid-cols-[210px_1fr]">
        <nav aria-label="My Stack sections" className="scroll-x lg:sticky lg:top-24 lg:self-start">
          <ul className="flex gap-1 lg:flex-col">
            {TABS.map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() => setTab(t.id)}
                  aria-current={tab === t.id ? 'page' : undefined}
                  className={cn(
                    'flex w-full items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-[13px] transition-colors',
                    tab === t.id
                      ? 'bg-ink/[0.05] text-ink'
                      : 'text-muted hover:bg-ink/[0.025] hover:text-ink',
                  )}
                >
                  <t.icon size={14} className={tab === t.id ? 'text-accent-soft' : 'text-faint'} />
                  {t.label}
                </button>
              </li>
            ))}
            <li className="mt-1 border-t border-line pt-1">
              <Link
                to="/account"
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] text-muted hover:bg-ink/[0.025] hover:text-ink"
              >
                <User size={14} className="text-faint" /> Account settings
              </Link>
            </li>
          </ul>
        </nav>

        <div className="min-w-0">
          {tab === 'overview' && (
            <div className="space-y-8">
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((s) => (
                  <div key={s.label} className="card p-4">
                    <p className="text-[11px] font-semibold tracking-[0.12em] text-faint uppercase">{s.label}</p>
                    <p className="mt-1.5 text-2xl font-semibold tracking-tight text-ink">{s.value}</p>
                    <p className="mt-0.5 text-[11px] text-muted">{s.sub}</p>
                  </div>
                ))}
              </div>

              <section>
                <div className="flex items-end justify-between">
                  <h2 className="text-lg font-semibold text-ink">Your saved tools</h2>
                  <button type="button" onClick={() => setTab('favorites')} className="text-xs text-muted hover:text-ink">
                    View all →
                  </button>
                </div>
                {savedTools.length === 0 ? (
                  <div className="mt-4">
                    <EmptyState
                      compact
                      icon={Heart}
                      title="No saved AI tools yet"
                      description="Save tools to build your personal stack."
                      action={<Button to="/explore" size="sm">Explore AI</Button>}
                    />
                  </div>
                ) : (
                  <div className="mt-4">
                    <ToolGrid tools={savedTools.slice(0, 3)} columns="wide" skeletonCount={3} />
                  </div>
                )}
              </section>

              <section>
                <div className="flex items-end justify-between">
                  <h2 className="text-lg font-semibold text-ink">Recommended for you</h2>
                  <span className="text-[11px] text-faint">Based on your saved tools</span>
                </div>
                <div className="mt-4">
                  <ToolGrid tools={recommendations} columns="wide" skeletonCount={3} />
                </div>
              </section>

              {data.searches.length > 0 && (
                <section>
                  <h2 className="text-lg font-semibold text-ink">Recent searches</h2>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {data.searches.slice(0, 8).map((s, i) => (
                      <Link key={`${s.ts}-${i}`} to={`/search?q=${encodeURIComponent(s.q)}`} className="chip chip-sm !h-7">
                        {s.q}
                      </Link>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}

          {tab === 'favorites' && (
            <div>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-ink">
                  Favorites <span className="ml-1 text-sm font-normal text-faint">{savedTools.length}</span>
                </h2>
                {!isPremium && (
                  <span className="text-[11px] text-muted">
                    {savedTools.length} / {settings.freeFavoritesLimit} free limit
                  </span>
                )}
              </div>
              <div className="mt-4">
                <ToolGrid
                  tools={savedTools}
                  emptyTitle="No saved AI tools yet"
                  emptyDescription="Save AI tools to build your personal stack."
                  emptyAction={<Button to="/explore">Explore AI</Button>}
                />
              </div>
            </div>
          )}

          {tab === 'recent' && (
            <div>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-ink">Recently viewed</h2>
                {recentTools.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      clearRecent()
                      toast({ title: 'History cleared' })
                    }}
                    className="inline-flex items-center gap-1 text-xs text-muted hover:text-danger"
                  >
                    <Trash2 size={12} /> Clear history
                  </button>
                )}
              </div>
              {recentTools.length === 0 ? (
                <div className="mt-4">
                  <EmptyState
                    icon={Clock}
                    title="Nothing viewed yet"
                    description="Tools you open will appear here so you can pick up where you left off."
                    action={<Button to="/explore" variant="secondary">Browse tools</Button>}
                  />
                </div>
              ) : (
                <ul className="mt-4 space-y-2">
                  {recentTools.map(({ tool, ts }) => (
                    <li key={tool.id} className="card flex items-center gap-3 p-3.5">
                      <ToolLogo name={tool.name} size="sm" />
                      <div className="min-w-0 flex-1">
                        <Link to={`/ai/${tool.slug}`} className="text-sm font-medium text-ink hover:underline">
                          {tool.name}
                        </Link>
                        <p className="truncate text-[11.5px] text-muted">{tool.tagline}</p>
                      </div>
                      <div className="hidden items-center gap-3 sm:flex">
                        <PricingBadge pricing={tool.pricing} />
                        <span className="text-[10.5px] text-faint">{formatDate(ts)}</span>
                      </div>
                      <Link to={`/ai/${tool.slug}`} className="text-xs text-accent-soft hover:underline">
                        Open
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {tab === 'comparisons' && (
            <div>
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-ink">Saved comparisons</h2>
                  <p className="mt-0.5 text-[12px] text-muted">
                    {compare.length} tool{compare.length === 1 ? '' : 's'} in the active comparison.
                  </p>
                </div>
                <div className="flex gap-2">
                  {compare.length > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        clearCompare()
                        toast({ title: 'Active comparison cleared' })
                      }}
                    >
                      Clear active
                    </Button>
                  )}
                  <Button to="/compare" size="sm">
                    Open Compare
                  </Button>
                </div>
              </div>
              {data.comparisons.length === 0 ? (
                <div className="mt-4">
                  <EmptyState
                    icon={Scale}
                    title="No saved comparisons"
                    description="Build a comparison and save it to reuse it later."
                    action={<Button to="/compare" variant="secondary">Open Compare</Button>}
                  />
                </div>
              ) : (
                <ul className="mt-4 space-y-2">
                  {data.comparisons.map((c) => (
                    <li key={c.id} className="card flex flex-wrap items-center gap-3 p-4">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-ink">{c.name}</p>
                        <p className="mt-0.5 text-[11px] text-faint">
                          {c.toolSlugs.length} tools · saved {formatDate(c.createdAt)}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          to={`/compare?tools=${c.toolSlugs.join(',')}`}
                          size="sm"
                          variant="secondary"
                        >
                          Load <ArrowRight size={12} />
                        </Button>
                        <button
                          type="button"
                          onClick={() => removeComparison(c.id)}
                          aria-label={`Delete ${c.name}`}
                          className="rounded-lg border border-line px-2 text-faint transition-colors hover:border-danger/40 hover:text-danger"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {tab === 'assistant' && (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-ink">Assistant history</h2>
                <div className="flex items-center gap-3 text-[11px] text-muted">
                  <span>{isPremium ? 'Unlimited plan' : `${assistantUsedToday} / ${settings.assistantDailyLimit} today`}</span>
                  <Button to="/assistant" size="sm" variant="secondary">
                    <Sparkles size={13} /> Open assistant
                  </Button>
                </div>
              </div>
              {data.assistantHistory.length === 0 ? (
                <div className="mt-4">
                  <EmptyState
                    icon={MessagesSquare}
                    title="No assistant searches yet"
                    description="Ask Stack Assistant what you want to accomplish and it will recommend tools from the directory."
                    action={<Button to="/assistant">Ask Stack Assistant</Button>}
                  />
                </div>
              ) : (
                <ul className="mt-4 space-y-2">
                  {data.assistantHistory.map((h, i) => (
                    <li key={`${h.ts}-${i}`} className="card flex items-center gap-3 p-3.5">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-ink/[0.03] text-violet">
                        <Sparkles size={13} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] text-ink">{h.q}</p>
                        <p className="text-[10.5px] text-faint">{formatDate(h.ts)}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => askAgain(h.q)}
                        className="inline-flex items-center gap-1 text-xs text-accent-soft hover:underline"
                      >
                        <RotateCcw size={12} /> Ask again
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
