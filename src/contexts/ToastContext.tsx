import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { AlertTriangle, CheckCircle2, Info, Sparkles, X, XCircle } from 'lucide-react'
import { cn } from '@/utils/cn'

type Tone = 'success' | 'error' | 'info' | 'premium' | 'warning' | 'default'

interface ToastInput {
  title: string
  description?: string
  tone?: Tone
}

interface ToastItem extends ToastInput {
  id: number
}

interface ToastApi {
  toast: (input: ToastInput) => void
}

const ToastContext = createContext<ToastApi | null>(null)

const ICONS = {
  success: CheckCircle2,
  error: XCircle,
  info: Info,
  premium: Sparkles,
  warning: AlertTriangle,
  default: Info,
}

const TONES: Record<Tone, string> = {
  success: 'text-success',
  error: 'text-danger',
  info: 'text-accent-soft',
  premium: 'text-violet',
  warning: 'text-warn',
  default: 'text-accent-soft',
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])
  const counter = useRef(0)

  const dismiss = useCallback((id: number) => {
    setItems((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const toast = useCallback(
    (input: ToastInput) => {
      const id = ++counter.current
      setItems((prev) => [...prev.slice(-2), { ...input, id }])
      window.setTimeout(() => dismiss(id), 3800)
    },
    [dismiss],
  )

  const value = useMemo(() => ({ toast }), [toast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed bottom-5 right-4 z-[120] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2 sm:right-6"
      >
        {items.map((t) => {
          const Icon = ICONS[t.tone ?? 'info']
          return (
            <div
              key={t.id}
              className="pointer-events-auto pop-in flex items-start gap-3 rounded-xl border border-line-strong bg-panel/90 p-3.5 shadow-2xl backdrop-blur-2xl"
              role="status"
            >
              <Icon size={17} className={cn('mt-0.5 shrink-0', TONES[t.tone ?? 'info'])} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-ink">{t.title}</p>
                {t.description && (
                  <p className="mt-0.5 text-xs leading-relaxed text-muted">{t.description}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismiss(t.id)}
                className="rounded-md p-1 text-faint transition-colors hover:bg-ink/5 hover:text-ink"
                aria-label="Dismiss notification"
              >
                <X size={14} />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used inside ToastProvider')
  return ctx
}
