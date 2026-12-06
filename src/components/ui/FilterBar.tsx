import { useState } from 'react'
import { SlidersHorizontal, X } from 'lucide-react'
import type { Category, Pricing, SortKey } from '@/types'
import { cn } from '@/utils/cn'
import { Modal } from './Modal'
import { Button } from './Button'

export interface FilterValue {
  pricing: Pricing[]
  minRating: number
  sort: SortKey
  category?: string
}

const PRICING_OPTIONS: { value: Pricing; label: string }[] = [
  { value: 'free', label: 'Free' },
  { value: 'freemium', label: 'Freemium' },
  { value: 'paid', label: 'Paid' },
]

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'popular', label: 'Most popular' },
  { value: 'rating', label: 'Top rated' },
  { value: 'newest', label: 'Newest' },
]

const RATING_OPTIONS = [
  { value: 0, label: 'Any rating' },
  { value: 4, label: '4.0+' },
  { value: 4.5, label: '4.5+' },
]

function activeCount(value: FilterValue): number {
  return (
    value.pricing.length +
    (value.minRating > 0 ? 1 : 0) +
    (value.sort !== 'relevance' ? 1 : 0) +
    (value.category ? 1 : 0)
  )
}

function Controls({
  value,
  onChange,
  categories,
}: {
  value: FilterValue
  onChange: (next: FilterValue) => void
  categories?: Category[]
}) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="mb-2 text-[11px] font-semibold tracking-[0.12em] text-faint uppercase">
          Pricing
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={cn('chip', value.pricing.length === 0 && 'chip-active')}
            onClick={() => onChange({ ...value, pricing: [] })}
          >
            All
          </button>
          {PRICING_OPTIONS.map((p) => {
            const active = value.pricing.includes(p.value)
            return (
              <button
                key={p.value}
                type="button"
                aria-pressed={active}
                className={cn('chip', active && 'chip-active')}
                onClick={() =>
                  onChange({
                    ...value,
                    pricing: active
                      ? value.pricing.filter((x) => x !== p.value)
                      : [...value.pricing, p.value],
                  })
                }
              >
                {p.label}
              </button>
            )
          })}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        <label className="sr-only" htmlFor="filter-rating">
          Minimum rating
        </label>
        <select
          id="filter-rating"
          className="select !h-9 w-auto min-w-[130px] !rounded-full !text-[0.8rem]"
          value={value.minRating}
          onChange={(e) => onChange({ ...value, minRating: Number(e.target.value) })}
        >
          {RATING_OPTIONS.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </select>

        <label className="sr-only" htmlFor="filter-sort">
          Sort results
        </label>
        <select
          id="filter-sort"
          className="select !h-9 w-auto min-w-[150px] !rounded-full !text-[0.8rem]"
          value={value.sort}
          onChange={(e) => onChange({ ...value, sort: e.target.value as SortKey })}
        >
          {SORT_OPTIONS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>

        {categories && categories.length > 0 && (
          <>
            <label className="sr-only" htmlFor="filter-category">
              Category
            </label>
            <select
              id="filter-category"
              className="select !h-9 w-auto min-w-[150px] !rounded-full !text-[0.8rem]"
              value={value.category ?? ''}
              onChange={(e) => onChange({ ...value, category: e.target.value || undefined })}
            >
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </>
        )}

        {activeCount(value) > 0 && (
          <button
            type="button"
            className="inline-flex items-center gap-1 text-xs text-muted transition-colors hover:text-ink"
            onClick={() =>
              onChange({ pricing: [], minRating: 0, sort: 'relevance', category: undefined })
            }
          >
            <X size={12} /> Clear all
          </button>
        )}
      </div>
    </div>
  )
}

export function FilterBar({
  value,
  onChange,
  categories,
  className,
}: {
  value: FilterValue
  onChange: (next: FilterValue) => void
  categories?: Category[]
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const count = activeCount(value)

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <div className="hidden md:block">
        <Controls value={value} onChange={onChange} categories={categories} />
      </div>
      <div className="flex items-center justify-between md:hidden">
        <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>
          <SlidersHorizontal size={14} />
          Filters{count > 0 ? ` (${count})` : ''}
        </Button>
        {count > 0 && (
          <button
            type="button"
            className="inline-flex items-center gap-1 text-xs text-muted"
            onClick={() =>
              onChange({ pricing: [], minRating: 0, sort: 'relevance', category: undefined })
            }
          >
            <X size={12} /> Clear
          </button>
        )}
      </div>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Filter results"
        footer={<Button onClick={() => setOpen(false)}>Show results</Button>}
      >
        <Controls value={value} onChange={onChange} categories={categories} />
      </Modal>
    </div>
  )
}
