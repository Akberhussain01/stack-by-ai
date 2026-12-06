import { useEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Clock, FolderOpen, Search, Wrench } from 'lucide-react'
import { useData } from '@/contexts/DataContext'
import { useUserData } from '@/contexts/UserDataContext'
import { searchTools } from '@/utils/search'
import { track } from '@/services/analyticsService'
import { cn } from '@/utils/cn'

interface Item {
  id: string
  kind: 'tool' | 'category' | 'search'
  label: string
  sub?: string
  to: string
  query?: string
}

const POPULAR = ['best AI for coding', 'AI for video', 'free AI for students', 'AI for presentations']

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { tools, categories } = useData()
  const { data, recordSearch } = useUserData()
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return
    setQ('')
    setActive(0)
    const t = window.setTimeout(() => inputRef.current?.focus(), 40)
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      window.clearTimeout(t)
    }
  }, [open, onClose])

  const items = useMemo<Item[]>(() => {
    const query = q.trim()
    if (!query) {
      const recents: Item[] = data.searches.slice(0, 3).map((s) => ({
        id: `recent-${s.q}`,
        kind: 'search',
        label: s.q,
        sub: 'Recent search',
        to: `/search?q=${encodeURIComponent(s.q)}`,
        query: s.q,
      }))
      const trending: Item[] = tools
        .filter((t) => t.trending)
        .slice(0, 4)
        .map((t) => ({ id: `tool-${t.id}`, kind: 'tool', label: t.name, sub: t.tagline, to: `/ai/${t.slug}` }))
      return [...recents, ...trending]
    }
    const toolItems: Item[] = searchTools(tools, { query, pricing: [], minRating: 0, sort: 'relevance' }, categories)
      .slice(0, 6)
      .map((t) => ({ id: `tool-${t.id}`, kind: 'tool', label: t.name, sub: t.tagline, to: `/ai/${t.slug}` }))
    const catItems: Item[] = categories
      .filter((c) => c.name.toLowerCase().includes(query.toLowerCase()))
      .slice(0, 3)
      .map((c) => ({ id: `cat-${c.slug}`, kind: 'category', label: c.name, sub: c.blurb, to: `/category/${c.slug}` }))
    return [
      {
        id: 'search-all',
        kind: 'search',
        label: `Search all results for “${query}”`,
        to: `/search?q=${encodeURIComponent(query)}`,
        query,
      },
      ...toolItems,
      ...catItems,
    ]
  }, [q, tools, categories, data.searches])

  useEffect(() => {
    setActive(0)
  }, [q])

  const go = (item: Item) => {
    if (item.query) {
      recordSearch(item.query)
      track('search', { query: item.query })
    }
    onClose()
    navigate(item.to)
  }

  const onKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((i) => Math.min(items.length - 1, i + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => Math.max(0, i - 1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (items[active]) go(items[active])
      else if (q.trim()) go({ id: 'x', kind: 'search', label: q, to: `/search?q=${encodeURIComponent(q)}`, query: q })
    }
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[115] flex items-start justify-center px-4 pt-[12vh]">
      <div className="scrim absolute inset-0 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search Stack by AI"
        className="pop-in relative z-10 w-full max-w-xl overflow-hidden rounded-2xl border border-line-strong bg-panel/90 shadow-2xl backdrop-blur-2xl"
      >
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search size={17} className="text-faint" aria-hidden="true" />
          <input
            ref={inputRef}
            className="h-14 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-faint"
            placeholder="Search AI tools, categories or use cases…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={onKeyDown}
            aria-controls="command-results"
            aria-activedescendant={items[active]?.id}
            role="combobox"
            aria-expanded
          />
          <span className="kbd hidden sm:inline-flex">ESC</span>
        </div>
        <div id="command-results" role="listbox" className="max-h-[52vh] overflow-y-auto p-2">
          {!q.trim() && (
            <p className="px-3 py-2 text-[10px] font-semibold tracking-[0.14em] text-faint uppercase">
              Recent & trending
            </p>
          )}
          {items.length === 0 && (
            <p className="px-4 py-8 text-center text-sm text-muted">
              No matches. Try a broader search.
            </p>
          )}
          {items.map((item, i) => (
            <button
              key={item.id}
              id={item.id}
              role="option"
              aria-selected={i === active}
              type="button"
              onMouseEnter={() => setActive(i)}
              onClick={() => go(item)}
              className={cn(
                'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors',
                i === active ? 'bg-ink/[0.06]' : 'hover:bg-ink/[0.04]',
              )}
            >
              <span
                className={cn(
                  'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line',
                  item.kind === 'search' ? 'text-faint' : item.kind === 'tool' ? 'text-accent-soft' : 'text-violet',
                )}
              >
                {item.kind === 'tool' ? <Wrench size={14} /> : item.kind === 'category' ? <FolderOpen size={14} /> : item.query ? <Clock size={14} /> : <Search size={14} />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm text-ink">{item.label}</span>
                {item.sub && <span className="block truncate text-[11px] text-faint">{item.sub}</span>}
              </span>
              <ArrowRight size={14} className="text-faint" />
            </button>
          ))}
        </div>
        <div className="flex items-center justify-between border-t border-line px-4 py-2.5 text-[10px] text-faint">
          <span>↑↓ to navigate · Enter to open</span>
          <span className="flex items-center gap-2">
            Try:
            {POPULAR.slice(0, 2).map((p) => (
              <button
                key={p}
                type="button"
                className="hover:text-ink"
                onClick={() => {
                  setQ(p)
                  inputRef.current?.focus()
                }}
              >
                {p}
              </button>
            ))}
          </span>
        </div>
      </div>
    </div>
  )
}
