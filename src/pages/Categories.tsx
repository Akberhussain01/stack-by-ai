import { useMemo, useState } from 'react'
import { Search, X } from 'lucide-react'
import { useData } from '@/contexts/DataContext'
import { useSeo } from '@/hooks/useSeo'
import { CategoryCard } from '@/components/tools/CategoryCard'
import { EmptyState } from '@/components/ui/EmptyState'
import { Layers } from 'lucide-react'

export function Categories() {
  const { categories, tools } = useData()
  const [q, setQ] = useState('')
  useSeo({
    title: 'AI categories',
    description:
      'Browse every AI category on Stack by AI — assistants, coding, image, video, writing, research, business and more.',
    path: '/categories',
  })

  const visible = useMemo(() => {
    const needle = q.trim().toLowerCase()
    if (!needle) return categories
    return categories.filter(
      (c) =>
        c.name.toLowerCase().includes(needle) ||
        c.blurb.toLowerCase().includes(needle) ||
        c.description.toLowerCase().includes(needle),
    )
  }, [categories, q])

  const countFor = (slug: string) => tools.filter((t) => t.categories.includes(slug)).length

  return (
    <div className="wrap py-10 sm:py-14">
      <header className="max-w-2xl">
        <p className="eyebrow">Categories</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Start from the problem.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Every category groups tools that actually do the job — not every product that mentions
          the keyword. Pick a lane and filter further inside.
        </p>
      </header>

      <div className="relative mt-7 max-w-md">
        <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-faint" />
        <label htmlFor="category-search" className="sr-only">
          Search categories
        </label>
        <input
          id="category-search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search categories…"
          className="input !h-11 !rounded-full !pl-10 !pr-9"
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

      {visible.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={Layers}
            title="No categories match that search"
            description="Try a broader term, or browse everything in the directory."
            action={<a href="/explore" className="btn btn-secondary btn-sm">Explore all tools</a>}
          />
        </div>
      ) : (
        <div className="mt-7 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
          {visible.map((c) => (
            <CategoryCard key={c.slug} category={c} count={countFor(c.slug)} />
          ))}
        </div>
      )}
    </div>
  )
}
