import { Link } from 'react-router-dom'
import { Crown, Layers } from 'lucide-react'
import { useData } from '@/contexts/DataContext'
import { useSeo } from '@/hooks/useSeo'

export function Collections() {
  const { collections, tools } = useData()
  useSeo({
    title: 'Stack collections',
    description: 'Curated AI stacks for developers, students, creators, freelancers and more.',
    path: '/collections',
  })

  return (
    <div className="wrap py-10 sm:py-14">
      <header className="max-w-2xl">
        <p className="eyebrow">Curated</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Stack collections</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Starting points for a role or goal. Each collection is a short, opinionated stack — not
          an exhaustive list. Premium collections are marked.
        </p>
      </header>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {collections.map((c) => {
          const available = c.toolSlugs.filter((slug) => tools.some((t) => t.slug === slug)).length
          return (
            <Link
              key={c.slug}
              to={`/collections/${c.slug}`}
              className="card card-lift group relative flex flex-col overflow-hidden p-5 sm:p-6"
            >
              <div
                className="pointer-events-none absolute inset-0 opacity-70"
                style={{
                  background: `radial-gradient(300px 160px at 100% -10%, ${c.colors[0]}22, transparent 70%), radial-gradient(240px 140px at 0% 110%, ${c.colors[1]}18, transparent 70%)`,
                }}
              />
              <div className="relative flex items-center gap-2">
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-xl"
                  style={{ background: `linear-gradient(145deg, ${c.colors[0]}2c, ${c.colors[1]}1c)`, border: `1px solid ${c.colors[0]}3d` }}
                >
                  <Layers size={17} className="text-ink" />
                </span>
                {c.premiumOnly && (
                  <span className="badge badge-premium">
                    <Crown size={10} /> Premium
                  </span>
                )}
                <span className="ml-auto text-[11px] text-faint">{available} tools</span>
              </div>
              <h2 className="relative mt-4 text-lg font-semibold text-ink">{c.title}</h2>
              <p className="relative mt-1.5 line-clamp-3 text-[13px] leading-relaxed text-muted">{c.description}</p>
              <div className="relative mt-auto flex items-center gap-2 pt-5">
                {c.toolSlugs.slice(0, 4).map((slug) => {
                  const tool = tools.find((t) => t.slug === slug)
                  return tool ? (
                    <span
                      key={slug}
                      className="flex h-6 w-6 items-center justify-center rounded-md border border-line bg-ink/[0.04] text-[9px] font-semibold text-muted"
                      aria-hidden="true"
                      title={tool.name}
                    >
                      {tool.name.slice(0, 2).toUpperCase()}
                    </span>
                  ) : null
                })}
                <span className="ml-auto text-[12px] font-medium text-accent-soft opacity-80 group-hover:opacity-100">
                  View collection →
                </span>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
