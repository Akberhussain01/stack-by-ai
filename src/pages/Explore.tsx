import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { MessagesSquare, Search, X } from 'lucide-react'
import { useData } from '@/contexts/DataContext'
import { useUserData } from '@/contexts/UserDataContext'
import { useSeo } from '@/hooks/useSeo'
import { useMockLoading } from '@/hooks/useMockLoading'
import { searchTools } from '@/utils/search'
import { FilterBar, type FilterValue } from '@/components/ui/FilterBar'
import { ToolGrid } from '@/components/tools/ToolGrid'
import { Pagination } from '@/components/ui/Pagination'
import { Button } from '@/components/ui/Button'
import type { Pricing, SortKey } from '@/types'

const PAGE_SIZE = 9

function parseFilters(params: URLSearchParams): { q: string; filters: FilterValue } {
  const pricing = (params.get('pricing') ?? '')
    .split(',')
    .filter((p): p is Pricing => p === 'free' || p === 'freemium' || p === 'paid')
  const sort = (params.get('sort') as SortKey) || 'relevance'
  return {
    q: params.get('q') ?? '',
    filters: {
      pricing,
      minRating: Number(params.get('rating') ?? 0) || 0,
      sort: ['relevance', 'popular', 'rating', 'newest'].includes(sort) ? sort : 'relevance',
      category: params.get('category') ?? undefined,
    },
  }
}

export function Explore() {
  const { tools, categories } = useData()
  const { recordSearch } = useUserData()
  const [params, setParams] = useSearchParams()
  const initial = useMemo(() => parseFilters(params), []) // eslint-disable-line react-hooks/exhaustive-deps
  const [q, setQ] = useState(initial.q)
  const [filters, setFilters] = useState<FilterValue>(initial.filters)
  const [page, setPage] = useState(1)

  useSeo({
    title: 'Explore AI tools',
    description:
      'Browse and filter the full Stack by AI directory — pricing, rating, category and more.',
    path: '/explore',
  })

  useEffect(() => {
    const next = new URLSearchParams()
    if (q.trim()) next.set('q', q.trim())
    if (filters.pricing.length) next.set('pricing', filters.pricing.join(','))
    if (filters.minRating) next.set('rating', String(filters.minRating))
    if (filters.sort !== 'relevance') next.set('sort', filters.sort)
    if (filters.category) next.set('category', filters.category)
    setParams(next, { replace: true })
    setPage(1)
  }, [q, filters, setParams])

  const loading = useMockLoading(JSON.stringify({ q, filters }), 220)
  const results = useMemo(
    () => searchTools(tools, { query: q, ...filters }, categories),
    [tools, categories, q, filters],
  )

  const totalPages = Math.ceil(results.length / PAGE_SIZE)
  const safePage = Math.min(page, Math.max(1, totalPages))
  const pageTools = results.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const submit = () => {
    if (q.trim()) recordSearch(q)
    setPage(1)
  }

  return (
    <div className="wrap py-10 sm:py-14">
      <header className="max-w-2xl">
        <p className="eyebrow">Directory</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Explore AI tools
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          {tools.length} curated tools across {categories.length} categories. Filter by what
          matters — pricing, rating, category — and open anything for a full breakdown.
        </p>
      </header>

      <form
        className="mt-7 flex max-w-2xl items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
        role="search"
      >
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-faint" />
          <label htmlFor="explore-search" className="sr-only">
            Search AI tools
          </label>
          <input
            id="explore-search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search tools, features, use cases…"
            className="input !h-11 !rounded-full !pl-10 !pr-9"
            autoComplete="off"
          />
          {q && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQ('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-faint hover:text-ink"
            >
              <X size={14} />
            </button>
          )}
        </div>
        <Button type="submit" className="!h-11">
          Search
        </Button>
      </form>

      <div className="mt-6 rounded-2xl border border-line bg-ink/[0.015] p-4">
        <FilterBar value={filters} onChange={setFilters} categories={categories} />
        <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-[12px] text-muted">
          <span>
            {results.length} {results.length === 1 ? 'result' : 'results'}
            {q && <> for “{q}”</>}
          </span>
          <span className="hidden sm:inline text-faint">
            Page {safePage} of {Math.max(1, totalPages)}
          </span>
        </div>
      </div>

      <div className="mt-6">
        <ToolGrid
          tools={pageTools}
          loading={loading}
          emptyTitle="No AI tools match those filters"
          emptyDescription="Try removing a filter, or let Stack Assistant find a match from the full database."
          emptyAction={
            <div className="flex flex-wrap justify-center gap-2">
              <Button
                variant="secondary"
                onClick={() => {
                  setQ('')
                  setFilters({ pricing: [], minRating: 0, sort: 'relevance' })
                }}
              >
                Clear filters
              </Button>
              <Button to={`/assistant${q ? `?q=${encodeURIComponent(q)}` : ''}`} variant="premium">
                <MessagesSquare size={15} /> Ask Stack Assistant
              </Button>
            </div>
          }
        />
      </div>

      {!loading && results.length > PAGE_SIZE && (
        <div className="mt-8">
          <Pagination page={safePage} totalPages={totalPages} onChange={setPage} />
        </div>
      )}

      <p className="mt-10 text-[12px] text-faint">
        Looking for a starting point instead?{' '}
        <Link to="/collections" className="link">
          Browse curated collections
        </Link>
        .
      </p>
    </div>
  )
}
