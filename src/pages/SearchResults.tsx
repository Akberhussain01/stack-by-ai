import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Flame, Info, MessagesSquare, Search, Sparkles } from 'lucide-react'
import { useData } from '@/contexts/DataContext'
import { useUserData } from '@/contexts/UserDataContext'
import { useSeo } from '@/hooks/useSeo'
import { useMockLoading } from '@/hooks/useMockLoading'
import { searchTools } from '@/utils/search'
import { FilterBar, type FilterValue } from '@/components/ui/FilterBar'
import { ToolGrid } from '@/components/tools/ToolGrid'
import { Button } from '@/components/ui/Button'

export function SearchResults() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const { tools, categories } = useData()
  const { recordSearch } = useUserData()
  const [draft, setDraft] = useState(q)
  const [filters, setFilters] = useState<FilterValue>({
    pricing: [],
    minRating: 0,
    sort: 'relevance',
    category: params.get('category') ?? undefined,
  })

  useEffect(() => setDraft(q), [q])

  useSeo({
    title: q ? `Search: ${q}` : 'Search AI tools',
    description: q
      ? `AI tools matching “${q}” — compared, ranked and explained on Stack by AI.`
      : 'Search the Stack by AI directory.',
    path: q ? `/search?q=${encodeURIComponent(q)}` : '/search',
  })

  useEffect(() => {
    if (q.trim()) recordSearch(q)
  }, [q, recordSearch])

  const loading = useMockLoading(`${q}:${JSON.stringify(filters)}`, 240)

  const results = useMemo(
    () => searchTools(tools, { query: q, ...filters }, categories),
    [tools, categories, q, filters],
  )

  const submit = (value: string) => {
    const next = new URLSearchParams(params)
    if (value.trim()) next.set('q', value.trim())
    else next.delete('q')
    setParams(next)
  }

  return (
    <div className="wrap py-10 sm:py-14">
      <header className="max-w-3xl">
        <p className="eyebrow">Search</p>
        {q ? (
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Results for “{q}”
          </h1>
        ) : (
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            What do you want AI to do?
          </h1>
        )}
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Ranked across tool names, categories, tags, features and use cases — most relevant
          first. Sponsored placements are labeled and never silently reorder results.
        </p>
      </header>

      <form
        role="search"
        className="mt-7 flex max-w-2xl items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          submit(draft)
        }}
      >
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-faint" />
          <label htmlFor="results-search" className="sr-only">
            Search AI tools
          </label>
          <input
            id="results-search"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Search AI tools…"
            className="input !h-11 !rounded-full !pl-10"
            autoComplete="off"
          />
        </div>
        <Button type="submit" className="!h-11">
          Search
        </Button>
      </form>

      <div className="mt-6 rounded-2xl border border-line bg-ink/[0.015] p-4">
        <FilterBar value={filters} onChange={setFilters} categories={categories} />
        <p className="mt-3 border-t border-line pt-3 text-[12px] text-muted">
          {results.length} {results.length === 1 ? 'result' : 'results'}
        </p>
      </div>

      <div className="mt-6">
        <ToolGrid
          tools={results}
          loading={loading}
          emptyTitle="No AI tools found"
          emptyDescription={
            q
              ? `Nothing in the directory matches “${q}” with these filters. Stack Assistant can suggest the closest alternatives from our database.`
              : 'Try a search, or let Stack Assistant recommend tools from the directory.'
          }
          emptyAction={
            <div className="flex flex-wrap justify-center gap-2">
              <Button
                variant="secondary"
                onClick={() => {
                  setFilters({ pricing: [], minRating: 0, sort: 'relevance' })
                  submit('')
                }}
              >
                Reset search
              </Button>
              <Button to={`/assistant?q=${encodeURIComponent(q || 'What AI tool should I use?')}`} variant="premium">
                <MessagesSquare size={15} /> Ask Stack Assistant
              </Button>
            </div>
          }
        />
      </div>

      {q && (
        <div className="mt-10 rounded-2xl border border-line bg-ink/[0.015] p-4">
          <p className="text-[12px] text-muted">
            Still deciding?{' '}
            <Link
              to={`/assistant?q=${encodeURIComponent(q)}`}
              className="link inline-flex items-center gap-1"
            >
              <Sparkles size={12} /> Ask Stack for a ranked shortlist
            </Link>
            {' · '}
            <Link to="/find-my-ai" className="link inline-flex items-center gap-1">
              <Flame size={12} /> Or answer 4 questions in Find My AI
            </Link>
          </p>
        </div>
      )}

      <p className="mt-8 flex items-start gap-2 text-[11px] leading-relaxed text-faint">
        <Info size={13} className="mt-0.5 shrink-0" />
        Ratings and review counts in this demo are illustrative seed data and are labeled as such
        throughout the app. No sponsored tool changes organic ordering without disclosure.
      </p>
    </div>
  )
}
