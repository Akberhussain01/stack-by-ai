import { useMemo, useState } from 'react'
import { Flame, Info, Star } from 'lucide-react'
import { useData } from '@/contexts/DataContext'
import { useSeo } from '@/hooks/useSeo'
import { useMockLoading } from '@/hooks/useMockLoading'
import { searchTools } from '@/utils/search'
import { FilterBar, type FilterValue } from '@/components/ui/FilterBar'
import { ToolGrid } from '@/components/tools/ToolGrid'
import { SectionHeading } from '@/components/ui/SectionHeading'

export function Trending() {
  const { tools, categories } = useData()
  const [filters, setFilters] = useState<FilterValue>({ pricing: [], minRating: 0, sort: 'relevance' })
  useSeo({
    title: 'Trending AI tools',
    description: 'The AI tools getting the most attention on Stack by AI right now.',
    path: '/trending',
  })
  const loading = useMockLoading(JSON.stringify(filters), 220)

  const trending = useMemo(() => tools.filter((t) => t.trending), [tools])
  const visible = useMemo(
    () => searchTools(trending, { query: '', ...filters }, categories),
    [trending, categories, filters],
  )
  const editorsChoice = useMemo(() => tools.filter((t) => t.editorsChoice).slice(0, 3), [tools])

  return (
    <div className="wrap py-10 sm:py-14">
      <header className="max-w-2xl">
        <p className="eyebrow inline-flex items-center gap-1.5">
          <Flame size={13} className="text-warn" /> Trending
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Trending on Stack
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Tools with the most attention across the directory this cycle, plus editorial picks.
          Ranking reflects usage signals and curation — sponsored tools are always labeled.
        </p>
      </header>

      <div className="mt-6 rounded-2xl border border-line bg-ink/[0.015] p-4">
        <FilterBar value={filters} onChange={setFilters} categories={categories} />
      </div>

      <div className="mt-6">
        <ToolGrid
          tools={visible}
          loading={loading}
          emptyTitle="No trending tools match those filters"
          emptyDescription="Try relaxing pricing or rating filters."
        />
      </div>

      {editorsChoice.length > 0 && (
        <section className="mt-16">
          <SectionHeading
            eyebrow="Curation"
            title={
              <span className="inline-flex items-center gap-2">
                <Star size={20} className="text-warn" /> Editor’s choice
              </span>
            }
            description="Hand-picked for quality and usefulness — a curation label, not a paid placement."
          />
          <div className="mt-6">
            <ToolGrid tools={editorsChoice} />
          </div>
        </section>
      )}

      <p className="mt-10 flex items-start gap-2 text-[11px] leading-relaxed text-faint">
        <Info size={13} className="mt-0.5 shrink-0" />
        Trending status is a directory-level signal (views, saves and curation), not a claim about
        revenue or adoption. This demo uses illustrative seed data.
      </p>
    </div>
  )
}
