import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  Check,
  ExternalLink,
  Minus,
  Plus,
  Scale,
  Trash2,
  X,
} from 'lucide-react'
import { useData } from '@/contexts/DataContext'
import { useAuth } from '@/contexts/AuthContext'
import { useUserData } from '@/contexts/UserDataContext'
import { useToast } from '@/contexts/ToastContext'
import { useSeo } from '@/hooks/useSeo'
import { formatDate } from '@/utils/format'
import { PricingBadge } from '@/components/ui/Badge'
import { Rating } from '@/components/ui/Rating'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { ToolLogo } from '@/components/ui/ToolLogo'

const PLATFORM_LABELS: Record<string, string> = {
  web: 'Web',
  ios: 'iOS',
  android: 'Android',
  windows: 'Windows',
  mac: 'macOS',
  linux: 'Linux',
  api: 'API',
  browser: 'Extension',
  discord: 'Discord',
}

export function Compare() {
  const { tools, categories } = useData()
  const { isPremium } = useAuth()
  const {
    compare,
    addToCompare,
    setCompare,
    removeFromCompare,
    clearCompare,
    data,
    addComparison,
    removeComparison,
  } = useUserData()
  const { toast } = useToast()
  const [params, setParams] = useSearchParams()
  const [name, setName] = useState('')
  const initialised = useMemo(() => ({ done: false }), [])
  const [ready, setReady] = useState(false)

  useSeo({
    title: 'Compare AI tools',
    description: 'Put AI tools side by side — pricing, free plans, ratings, features, pros and cons.',
    path: '/compare',
  })

  // Hydrate from ?tools= once, then keep the URL in sync with the selection.
  useEffect(() => {
    if (ready) return
    if (!initialised.done && params.get('tools')) {
      initialised.done = true
      const slugs = (params.get('tools') ?? '').split(',').filter(Boolean)
      setCompare(slugs.filter((slug) => tools.some((t) => t.slug === slug)))
    }
    setReady(true)
  }, [ready, params, tools, initialised, setCompare])

  useEffect(() => {
    if (!ready) return
    const next = new URLSearchParams(params)
    if (compare.length) next.set('tools', compare.join(','))
    else next.delete('tools')
    setParams(next, { replace: true })
  }, [compare, ready, params, setParams])

  const selected = compare
    .map((slug) => tools.find((t) => t.slug === slug))
    .filter((t): t is NonNullable<typeof t> => Boolean(t))

  const limit = isPremium ? 4 : 2
  const available = tools.filter((t) => !compare.includes(t.slug) && (!t.premiumOnly || isPremium))

  const add = (slug: string) => {
    if (!slug) return
    const res = addToCompare(slug)
    if (res === 'limit') {
      toast({
        title: 'Comparison limit reached',
        description: isPremium ? 'Compare up to four tools at once.' : 'Free accounts compare 2 tools. Upgrade for 4.',
        tone: 'warning',
      })
    }
  }

  const saveComparison = () => {
    if (selected.length < 2) return
    const finalName = name.trim() || selected.map((t) => t.name).join(' vs ')
    addComparison(finalName, selected.map((t) => t.slug))
    setName('')
    toast({ title: 'Comparison saved', description: 'Find it under your saved comparisons.', tone: 'success' })
  }

  const loadComparison = (slugs: string[]) => {
    setCompare(slugs)
    toast({ title: 'Comparison loaded' })
  }

  const addSuggestions = tools.filter((t) => t.trending && !compare.includes(t.slug)).slice(0, 4)

  return (
    <div className="wrap py-10 sm:py-14">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="eyebrow inline-flex items-center gap-1.5">
            <Scale size={13} /> Compare
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Stack Compare</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Select two to {limit} tools. Differences are easier to spot side by side — pricing,
            free plans, features, pros and cons.
          </p>
        </div>
        {compare.length > 0 && (
          <button
            type="button"
            onClick={() => clearCompare()}
            className="btn btn-ghost btn-sm w-fit"
          >
            <Trash2 size={14} /> Clear comparison
          </button>
        )}
      </header>

      <div className="mt-6 flex flex-col gap-2 rounded-2xl border border-line bg-ink/[0.015] p-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2">
          <label htmlFor="add-tool" className="text-[11px] font-semibold tracking-[0.12em] text-faint uppercase">
            Add tool
          </label>
          <select
            id="add-tool"
            className="select !h-9 w-full min-w-[190px] !rounded-full !text-[0.8rem] sm:w-auto"
            value=""
            onChange={(e) => add(e.target.value)}
            disabled={compare.length >= limit}
          >
            <option value="">{compare.length >= limit ? `Limit reached (${limit})` : 'Choose a tool…'}</option>
            {available.map((t) => (
              <option key={t.id} value={t.slug}>
                {t.name}
              </option>
            ))}
          </select>
        </div>
        <p className="text-[11px] text-muted sm:ml-auto">
          {compare.length} / {limit} selected
          {!isPremium && (
            <>
              {' · '}
              <Link to="/pricing" className="text-accent-soft hover:underline">
                Premium compares up to 4
              </Link>
            </>
          )}
        </p>
      </div>

      {selected.length < 2 ? (
        <div className="mt-6">
          <EmptyState
            icon={Scale}
            title={selected.length === 0 ? 'Nothing to compare yet' : 'Add one more tool'}
            description={
              selected.length === 0
                ? 'Add tools from any card, tool page or the comparison tray. Pick two to see a side-by-side breakdown.'
                : `${selected[0].name} is ready — add a second tool to see the comparison.`
            }
            action={
              selected.length === 0 ? (
                <div className="flex flex-wrap justify-center gap-2">
                  <Button to="/explore">Explore AI tools</Button>
                  <Button to="/assistant" variant="secondary">
                    Ask Stack Assistant
                  </Button>
                </div>
              ) : undefined
            }
          />
          {addSuggestions.length > 0 && (
            <div className="mt-6 text-center">
              <p className="text-[11px] font-semibold tracking-[0.12em] text-faint uppercase">Quick add</p>
              <div className="mt-2 flex flex-wrap justify-center gap-1.5">
                {addSuggestions.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => add(t.slug)}
                    className="chip chip-sm"
                  >
                    <Plus size={11} /> {t.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="scroll-x mt-6 rounded-2xl border border-line">
            <table className="w-full min-w-[720px] border-collapse text-left">
              <thead>
                <tr className="cmp-head">
                  <th scope="col" className="sticky left-0 z-10 w-[190px] bg-panel/95 px-4 py-4 text-[11px] font-semibold tracking-[0.12em] text-faint uppercase">
                    Feature
                  </th>
                  {selected.map((t) => (
                    <th key={t.slug} scope="col" className="min-w-[190px] px-4 py-4 align-top">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <ToolLogo name={t.name} size="sm" />
                          <div>
                            <Link to={`/ai/${t.slug}`} className="block text-sm font-semibold text-ink hover:underline">
                              {t.name}
                            </Link>
                            <span className="text-[11px] text-muted">{t.tagline.slice(0, 40)}…</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCompare(t.slug)}
                          aria-label={`Remove ${t.name}`}
                          className="rounded p-1 text-faint transition-colors hover:text-danger"
                        >
                          <X size={13} />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-line">
                  <th scope="row" className="sticky left-0 z-10 bg-panel/95 px-4 py-3 text-xs font-medium text-muted">Pricing</th>
                  {selected.map((t) => (
                    <td key={t.slug} className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <PricingBadge pricing={t.pricing} />
                        <span className="text-xs text-muted">{t.priceFrom}</span>
                      </div>
                    </td>
                  ))}
                </tr>
                <tr className="border-t border-line">
                  <th scope="row" className="sticky left-0 z-10 bg-panel/95 px-4 py-3 text-xs font-medium text-muted">Free plan</th>
                  {selected.map((t) => (
                    <td key={t.slug} className="px-4 py-3 text-xs">
                      {t.freePlan ? (
                        <span className="inline-flex items-center gap-1.5 text-success"><Check size={13} /> Available</span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-faint"><Minus size={13} /> None</span>
                      )}
                    </td>
                  ))}
                </tr>
                <tr className="border-t border-line">
                  <th scope="row" className="sticky left-0 z-10 bg-panel/95 px-4 py-3 text-xs font-medium text-muted">Rating</th>
                  {selected.map((t) => (
                    <td key={t.slug} className="px-4 py-3">
                      <Rating value={t.rating} count={t.reviewCount} />
                    </td>
                  ))}
                </tr>
                <tr className="border-t border-line">
                  <th scope="row" className="sticky left-0 z-10 bg-panel/95 px-4 py-3 text-xs font-medium text-muted">Categories</th>
                  {selected.map((t) => (
                    <td key={t.slug} className="px-4 py-3 text-xs text-muted">
                      {t.categories.map((c) => categories.find((x) => x.slug === c)?.name ?? c).join(', ')}
                    </td>
                  ))}
                </tr>
                <tr className="border-t border-line">
                  <th scope="row" className="sticky left-0 z-10 bg-panel/95 px-4 py-3 text-xs font-medium text-muted">Platforms</th>
                  {selected.map((t) => (
                    <td key={t.slug} className="px-4 py-3 text-xs text-muted">
                      {t.platforms.map((p) => PLATFORM_LABELS[p] ?? p).join(', ')}
                    </td>
                  ))}
                </tr>
                <tr className="border-t border-line">
                  <th scope="row" className="sticky left-0 z-10 bg-panel/95 px-4 py-3 text-xs font-medium text-muted">Best for</th>
                  {selected.map((t) => (
                    <td key={t.slug} className="px-4 py-3 text-xs leading-relaxed text-muted">
                      {t.useCases.slice(0, 4).join(', ')}
                    </td>
                  ))}
                </tr>
                <tr className="border-t border-line">
                  <th scope="row" className="sticky left-0 z-10 bg-panel/95 px-4 py-3 text-xs font-medium text-muted">Key features</th>
                  {selected.map((t) => (
                    <td key={t.slug} className="px-4 py-3 align-top">
                      <ul className="space-y-1">
                        {t.features.slice(0, 4).map((f) => (
                          <li key={f} className="flex items-start gap-1.5 text-[11.5px] leading-relaxed text-muted">
                            <Check size={11} className="mt-0.5 shrink-0 text-accent-soft" /> {f}
                          </li>
                        ))}
                      </ul>
                      {t.features.length > 4 && (
                        <p className="mt-1 text-[10.5px] text-faint">+ {t.features.length - 4} more</p>
                      )}
                    </td>
                  ))}
                </tr>
                <tr className="border-t border-line">
                  <th scope="row" className="sticky left-0 z-10 bg-panel/95 px-4 py-3 text-xs font-medium text-muted">Pros</th>
                  {selected.map((t) => (
                    <td key={t.slug} className="px-4 py-3 align-top">
                      <ul className="space-y-1">
                        {t.pros.map((p) => (
                          <li key={p} className="text-[11.5px] leading-relaxed text-muted">{p}</li>
                        ))}
                      </ul>
                    </td>
                  ))}
                </tr>
                <tr className="border-t border-line">
                  <th scope="row" className="sticky left-0 z-10 bg-panel/95 px-4 py-3 text-xs font-medium text-muted">Cons</th>
                  {selected.map((t) => (
                    <td key={t.slug} className="px-4 py-3 align-top">
                      <ul className="space-y-1">
                        {t.cons.map((c) => (
                          <li key={c} className="text-[11.5px] leading-relaxed text-muted">{c}</li>
                        ))}
                      </ul>
                    </td>
                  ))}
                </tr>
                <tr className="border-t border-line">
                  <th scope="row" className="sticky left-0 z-10 bg-panel/95 px-4 py-3 text-xs font-medium text-muted">Action</th>
                  {selected.map((t) => (
                    <td key={t.slug} className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        <Button to={`/ai/${t.slug}`} size="sm" className="!h-7 !px-2.5 !text-[11px]">Details</Button>
                        <Button to={`/go/${t.slug}`} variant="ghost" size="sm" className="!h-7 !px-2.5 !text-[11px]">
                          Visit <ExternalLink size={10} />
                        </Button>
                      </div>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-[10.5px] text-faint">
            Scroll horizontally on smaller screens. Ratings and review counts are illustrative
            seed data in this demo.
          </p>

          <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_320px]">
            <div className="card p-5">
              <h2 className="text-sm font-semibold text-ink">Save this comparison</h2>
              <p className="mt-1 text-[11.5px] text-muted">
                Saved comparisons are kept in My Stack for quick access.
              </p>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <label htmlFor="comparison-name" className="sr-only">
                  Comparison name
                </label>
                <input
                  id="comparison-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={selected.map((t) => t.name).join(' vs ')}
                  className="input !h-10 flex-1"
                />
                <Button onClick={saveComparison} className="!h-10">
                  Save comparison
                </Button>
              </div>
            </div>

            <div className="card p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-ink">Saved comparisons</h2>
                <span className="text-[11px] text-faint">{data.comparisons.length}</span>
              </div>
              {data.comparisons.length === 0 ? (
                <p className="mt-2 text-[11.5px] leading-relaxed text-muted">
                  None yet. Save this one to reuse it later.
                </p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {data.comparisons.slice(0, 5).map((c) => (
                    <li key={c.id} className="rounded-lg border border-line bg-ink/[0.015] p-2.5">
                      <p className="truncate text-[12px] font-medium text-ink">{c.name}</p>
                      <p className="mt-0.5 text-[10.5px] text-faint">
                        {c.toolSlugs.length} tools · {formatDate(c.createdAt)}
                      </p>
                      <div className="mt-1.5 flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => loadComparison(c.toolSlugs)}
                          className="text-[11px] text-accent-soft hover:underline"
                        >
                          Load
                        </button>
                        <button
                          type="button"
                          onClick={() => removeComparison(c.id)}
                          className="text-[11px] text-faint hover:text-danger"
                        >
                          Delete
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              <Link to="/my-stack" className="mt-3 inline-flex items-center gap-1 text-[11px] text-muted hover:text-ink">
                Open My Stack <ArrowRight size={11} />
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
