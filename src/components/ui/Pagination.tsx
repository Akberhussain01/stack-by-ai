import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/utils/cn'

export function Pagination({
  page,
  totalPages,
  onChange,
}: {
  page: number
  totalPages: number
  onChange: (page: number) => void
}) {
  if (totalPages <= 1) return null
  const pages: number[] = []
  const start = Math.max(1, Math.min(page - 2, totalPages - 4))
  for (let i = start; i < start + 5 && i <= totalPages; i++) pages.push(i)

  return (
    <nav className="flex items-center justify-center gap-1.5" aria-label="Pagination">
      <button
        type="button"
        className="btn btn-secondary btn-sm btn-icon"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
      >
        <ChevronLeft size={15} />
      </button>
      {pages.map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => onChange(p)}
          aria-current={p === page ? 'page' : undefined}
          className={cn(
            'h-8 min-w-8 rounded-lg border px-2 text-xs font-semibold transition-colors',
            p === page
              ? 'border-accent/50 bg-accent/15 text-accent-soft'
              : 'border-line text-muted hover:border-line-strong hover:text-ink',
          )}
        >
          {p}
        </button>
      ))}
      <button
        type="button"
        className="btn btn-secondary btn-sm btn-icon"
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        aria-label="Next page"
      >
        <ChevronRight size={15} />
      </button>
    </nav>
  )
}
