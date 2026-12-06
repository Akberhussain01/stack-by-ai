import { Link } from 'react-router-dom'
import { Scale, X } from 'lucide-react'
import { useData } from '@/contexts/DataContext'
import { useUserData } from '@/contexts/UserDataContext'
import { ToolLogo } from '@/components/ui/ToolLogo'

export function CompareTray() {
  const { compare, clearCompare } = useUserData()
  const { getTool } = useData()

  if (compare.length === 0) return null
  const tools = compare.map((slug) => getTool(slug)).filter(Boolean)

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[80] flex justify-center px-4">
      <div className="pointer-events-auto pop-in flex w-full max-w-xl items-center gap-3 rounded-2xl border border-line-strong bg-panel/90 p-3 shadow-2xl backdrop-blur-2xl">
        <div className="flex -space-x-2">
          {tools.slice(0, 4).map((t) => (
            <span key={t!.slug} className="rounded-xl ring-2 ring-panel">
              <ToolLogo name={t!.name} size="sm" />
            </span>
          ))}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-ink">
            {compare.length} AI {compare.length === 1 ? 'tool' : 'tools'} selected
          </p>
          <p className="truncate text-[11px] text-muted">
            {compare.length < 2 ? 'Add at least one more to compare' : 'Ready to compare side by side'}
          </p>
        </div>
        <button
          type="button"
          onClick={clearCompare}
          className="hidden items-center gap-1 rounded-lg px-2 py-1.5 text-xs text-faint transition-colors hover:bg-ink/5 hover:text-ink sm:flex"
        >
          <X size={12} /> Clear
        </button>
        <Link
          to="/compare"
          className={
            compare.length >= 2
              ? 'btn btn-primary btn-sm'
              : 'btn btn-secondary btn-sm pointer-events-none opacity-50'
          }
          aria-disabled={compare.length < 2}
        >
          <Scale size={14} /> Compare now
        </Link>
      </div>
    </div>
  )
}
