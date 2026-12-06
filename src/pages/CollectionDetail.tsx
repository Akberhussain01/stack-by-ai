import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Crown, Layers } from 'lucide-react'
import { useData } from '@/contexts/DataContext'
import { useAuth } from '@/contexts/AuthContext'
import { useSeo } from '@/hooks/useSeo'
import { Button } from '@/components/ui/Button'
import { PremiumLock } from '@/components/ui/PremiumLock'
import { ToolCard } from '@/components/tools/ToolCard'
import { EmptyState } from '@/components/ui/EmptyState'
import { NotFound } from './NotFound'

export function CollectionDetail() {
  const { slug = '' } = useParams()
  const { collections, tools } = useData()
  const { isPremium } = useAuth()
  const collection = collections.find((c) => c.slug === slug)

  useSeo({
    title: collection ? collection.title : 'Collection not found',
    description: collection?.description,
    path: `/collections/${slug}`,
  })

  if (!collection) return <NotFound />

  const [c0, c1] = collection.colors
  const locked = collection.premiumOnly && !isPremium
  const ordered = collection.toolSlugs
    .map((s) => tools.find((t) => t.slug === s))
    .filter((t): t is NonNullable<typeof t> => Boolean(t))

  return (
    <div>
      <section className="relative overflow-hidden border-b border-line">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(680px 320px at 10% -20%, ${c0}2c, transparent 70%), radial-gradient(560px 280px at 90% 120%, ${c1}22, transparent 70%)`,
          }}
        />
        <div className="wrap relative py-10 sm:py-14">
          <Link to="/collections" className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-ink">
            <ArrowLeft size={13} /> All collections
          </Link>
          <div className="mt-5 flex items-start gap-4">
            <span
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl"
              style={{ background: `linear-gradient(145deg, ${c0}2c, ${c1}1c)`, border: `1px solid ${c0}45` }}
            >
              <Layers size={22} className="text-ink" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{collection.title}</h1>
                {collection.premiumOnly && (
                  <span className="badge badge-premium"><Crown size={10} /> Premium collection</span>
                )}
              </div>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">{collection.description}</p>
              <p className="mt-2.5 text-[12px] text-faint">{ordered.length} tools in this stack</p>
            </div>
          </div>
        </div>
      </section>

      <div className="wrap py-8">
        {locked ? (
          <div className="max-w-3xl">
            <PremiumLock
              title="Premium collection"
              description="This collection is part of Stack Premium. Unlock to see the full stack and the reasoning behind each pick."
            />
            <div className="mt-6 grid gap-4 opacity-40 select-none sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
              {ordered.slice(0, 3).map((t) => (
                <div key={t.id} className="pointer-events-none">
                  <ToolCard tool={t} />
                </div>
              ))}
            </div>
          </div>
        ) : ordered.length === 0 ? (
          <EmptyState
            icon={Layers}
            title="This collection is empty"
            description="An administrator hasn’t added tools to this collection yet."
            action={<Button to="/explore">Explore all tools</Button>}
          />
        ) : (
          <div>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-[12px] text-muted">
                Ranked list — order reflects curation priority, not paid placement.
              </p>
              <Button to="/compare" variant="secondary" size="sm">Open Compare</Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {ordered.map((t, i) => (
                <div key={t.id} className="relative">
                  <span className="mb-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-faint">
                    <span className="flex h-5 w-5 items-center justify-center rounded-md border border-line bg-ink/[0.03] text-[10px] text-muted">
                      {i + 1}
                    </span>
                    Rank
                  </span>
                  <ToolCard tool={t} />
                </div>
              ))}
            </div>
            <p className="mt-6 text-[11px] leading-relaxed text-faint">
              Tools are included because they fit the collection’s purpose. Sponsored tools are
              labeled on their cards; inclusion is never sold without disclosure.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
