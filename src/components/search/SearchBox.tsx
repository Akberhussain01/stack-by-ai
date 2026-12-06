import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, FolderOpen, Search, Wrench } from 'lucide-react'
import { useData } from '@/contexts/DataContext'
import { useUserData } from '@/contexts/UserDataContext'
import { buildSuggestions } from '@/utils/search'
import { track } from '@/services/analyticsService'
import { cn } from '@/utils/cn'

export function SearchBox({
  variant = 'compact',
  initialValue = '',
  placeholder,
  autoFocus = false,
  onSubmit,
}: {
  variant?: 'hero' | 'compact'
  initialValue?: string
  placeholder?: string
  autoFocus?: boolean
  onSubmit?: (query: string) => void
}) {
  const { tools, categories } = useData()
  const { recordSearch } = useUserData()
  const navigate = useNavigate()
  const [value, setValue] = useState(initialValue)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setValue(initialValue)
  }, [initialValue])

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus()
  }, [autoFocus])

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [])

  const suggestions = value.trim() ? buildSuggestions(tools, categories, value) : []

  const submit = (query: string) => {
    const q = query.trim()
    if (!q) return
    recordSearch(q)
    track('search', { query: q })
    setOpen(false)
    setActive(-1)
    onSubmit?.(q)
    navigate(`/search?q=${encodeURIComponent(q)}`)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setOpen(true)
      setActive((i) => Math.min(suggestions.length - 1, i + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => Math.max(-1, i - 1))
    } else if (e.key === 'Enter') {
      if (open && active >= 0 && suggestions[active]) {
        e.preventDefault()
        const s = suggestions[active]
        setOpen(false)
        if (s.type === 'query') submit(value)
        else {
          navigate(s.to)
          setOpen(false)
        }
      } else {
        submit(value)
      }
    } else if (e.key === 'Escape') {
      setOpen(false)
      setActive(-1)
    }
  }

  return (
    <div ref={wrapperRef} className="relative w-full">
      <div className={cn('search-shell', variant === 'hero' && 'sm:!rounded-2xl')}>
        <Search size={variant === 'hero' ? 20 : 17} className="shrink-0 text-faint" aria-hidden="true" />
        <label htmlFor={`global-search-${variant}`} className="sr-only">
          Search AI tools
        </label>
        <input
          id={`global-search-${variant}`}
          ref={inputRef}
          className="search-input"
          type="search"
          role="combobox"
          aria-expanded={open}
          aria-controls="search-suggestions"
          aria-autocomplete="list"
          autoComplete="off"
          placeholder={placeholder ?? 'What do you want AI to help you with?'}
          value={value}
          onChange={(e) => {
            setValue(e.target.value)
            setOpen(true)
            setActive(-1)
          }}
          onFocus={() => value.trim() && setOpen(true)}
          onKeyDown={onKeyDown}
        />
        <button
          type="button"
          onClick={() => submit(value)}
          className={cn(
            'btn btn-primary shrink-0',
            variant === 'hero' ? 'h-11 px-5' : 'btn-sm',
          )}
          aria-label="Search"
        >
          {variant === 'hero' ? (
            <>
              <span className="hidden sm:inline">Search</span>
              <ArrowRight size={16} />
            </>
          ) : (
            <ArrowRight size={15} />
          )}
        </button>
      </div>

      {open && suggestions.length > 0 && (
        <div
          id="search-suggestions"
          role="listbox"
          className="pop-in absolute inset-x-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-xl border border-line-strong bg-panel/90 shadow-2xl backdrop-blur-2xl"
        >
          {suggestions.map((s, i) => (
            <button
              key={s.to}
              type="button"
              role="option"
              aria-selected={i === active}
              className={cn(
                'flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm transition-colors',
                i === active ? 'bg-ink/[0.06] text-ink' : 'text-muted hover:bg-ink/[0.04] hover:text-ink',
              )}
              onClick={() => {
                if (s.type === 'query') submit(value)
                else navigate(s.to)
                setOpen(false)
              }}
              onMouseEnter={() => setActive(i)}
            >
              {s.type === 'tool' ? (
                <Wrench size={14} className="shrink-0 text-accent-soft" />
              ) : s.type === 'category' ? (
                <FolderOpen size={14} className="shrink-0 text-violet" />
              ) : (
                <Search size={14} className="shrink-0 text-faint" />
              )}
              <span className="truncate">{s.label}</span>
              {s.type !== 'query' && (
                <span className="ml-auto text-[10px] text-faint uppercase">{s.type}</span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
