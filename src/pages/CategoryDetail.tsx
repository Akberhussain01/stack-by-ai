import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Search, SearchX } from 'lucide-react'
import { useData } from '@/contexts/DataContext'
import { useSeo } from '@/hooks/useSeo'
import { useMockLoading } from '@/hooks/useMockLoading'
import { searchTools } from '@/utils/search'
import { FilterBar, type FilterValue } from '@/components/ui/FilterBar'
import { ToolGrid } from '@/components/tools/ToolGrid'
import { Button } from '@/components/ui/Button'
import { NotFound } from './NotFound'
import { CategoryCard } from '@/components/tools/CategoryCard'

export function CategoryDetail() {
  const { slug = '' } = useParams()
  const { categories, tools, getCategory } = useData()
  const category = getCategory(slug)
  const [q, setQ] = useState('')
  const [filters, setFilters] = useState<FilterValue>({
    pricing: [],
    minRating: 0,
    sort: 'relevance',
  })

  useSeo({
    title: category ? `${category.name} AI tools` : 'Category not found',
    description: category?.description ?? 'This category could not be found.',
    path: `/category/${slug}`,
  })

  const loading = useMockLoading(`${slug}:${JSON.stringify(filters)}:${q}`, 200)

  const results = useMemo(() => {
    if (!category) return []
    return searchTools(tools, { query: q, ...filters, category: category.slug }, categories)
  }, [tools, categories, q, filters, category])

  if (!category) return <NotFound />

  const related = categories.filter((c) => c.slug !== category.slug).slice(0, 4)
  const [c0, c1] = category.colors

  return (
    <div>
      <section className="relative overflow-hidden border-b border-line">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(640px 300px at 12% -20%, ${c0}26, transparent 70%), radial-gradient(520px 260px at 88% 120%, ${c1}1e, transparent 70%)`,
          }}
        />
        <div className="wrap relative py-10 sm:py-14">
          <Link
            to="/categories"
            className="inline-flex items-center gap-1.5 text-xs text-muted transition-colors hover:text-ink"
          >
            <ArrowLeft size={13} /> All categories
          </Link>
          <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-4">
              <span
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-2xl"
                style={{
                  background: `linear-gradient(145deg, ${c0}2a, ${c1}1c)`,
                  border: `1px solid ${c0}45`,
                }}
                aria-hidden="true"
              >
                {category.emoji}
              </span>
              <div>
                <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                  {category.name}
                </h1>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
                  {category.description}
                </p>
                <p className="mt-2.5 text-[12px] text-faint">
                  {tools.filter((t) => t.categories.includes(category.slug)).length} tools in this
                  category
                </p>
              </div>
            </div>
            <Button to="/explore" variant="secondary" size="sm" className="w-fit">
              Explore full directory
            </Button>
          </div>
        </div>
      </section>

      <div className="wrap py-8">
        <div className="relative max-w-md">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-faint" />
          <label htmlFor="category-tool-search" className="sr-only">
            Search within {category.name}
          </label>
          <input
            id="category-tool-search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={`Search within ${category.name}…`}
            className="input !h-10 !rounded-full !pl-10"
          />
        </div>

        <div className="mt-4 rounded-2xl border border-line bg-ink/[0.015] p-4">
          <FilterBar value={filters} onChange={setFilters} />
          <p className="mt-3 border-t border-line pt-3 text-[12px] text-muted">
            {results.length} {results.length === 1 ? 'tool' : 'tools'}
            {q && <> matching “{q}”</>}
          </p>
        </div>

        <div className="mt-6">
          <ToolGrid
            tools={results}
            loading={loading}
            emptyTitle={`No ${category.name} tools found`}
            emptyDescription="Try clearing filters or search the assistant across every category."
            emptyAction={
              <div className="flex flex-wrap justify-center gap-2">
                <Button
                  variant="secondary"
                  onClick={() => {
                    setQ('')
                    setFilters({ pricing: [], minRating: 0, sort: 'relevance' })
                  }}
                >
                  <SearchX size={14} /> Clear filters
                </Button>
                <Button to={`/assistant?q=${encodeURIComponent(q || category.name)}`} variant="premium">
                  Ask Stack Assistant
                </Button>
              </div>
            }
          />
        </div>

        <div className="mt-14 border-t border-line pt-8">
          <h2 className="text-sm font-semibold text-ink">Related categories</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
            {related.map((c) => (
              <CategoryCard
                key={c.slug}
                category={c}
                count={tools.filter((t) => t.categories.includes(c.slug)).length}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
