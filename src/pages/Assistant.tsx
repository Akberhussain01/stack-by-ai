import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  Check,
  Eraser,
  Heart,
  Infinity as InfinityIcon,
  Scale,
  Send,
  Sparkles,
  Zap,
} from 'lucide-react'
import type { ChatMessage } from '@/types'
import { useData } from '@/contexts/DataContext'
import { useAuth } from '@/contexts/AuthContext'
import { useUserData } from '@/contexts/UserDataContext'
import { useToast } from '@/contexts/ToastContext'
import { useSeo } from '@/hooks/useSeo'
import { uid } from '@/services/storage'
import { getAssistantReply } from '@/services/assistantService'
import { track } from '@/services/analyticsService'
import { Button } from '@/components/ui/Button'
import { ToolLogo } from '@/components/ui/ToolLogo'
import { PremiumLock } from '@/components/ui/PremiumLock'

const SUGGESTED = [
  'Best AI for coding',
  'Best free AI',
  'AI for students',
  'AI for YouTube',
  'AI for images',
  'AI for business',
  'Compare ChatGPT and Claude',
]

export function Assistant() {
  const { tools, categories, settings, getTool } = useData()
  const { isPremium } = useAuth()
  const {
    data,
    pushChat,
    clearChat,
    recordAssistant,
    assistantUsedToday,
    canUseAssistant,
    addToCompare,
    setCompare,
    isFavorite,
    toggleFavorite,
  } = useUserData()
  const { toast } = useToast()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [input, setInput] = useState('')
  const [pending, setPending] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const paramSent = useRef(false)

  useSeo({
    title: 'Stack Assistant',
    description:
      'Tell Stack what you want to accomplish and get ranked AI recommendations from the directory.',
    path: '/assistant',
  })

  const messages = data.assistantChat
  const limit = settings.assistantDailyLimit
  const usagePct = Math.min(100, Math.round((assistantUsedToday / Math.max(1, limit)) * 100))

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages.length, pending])

  const send = async (raw: string) => {
    const text = raw.trim()
    if (!text || pending) return
    if (!canUseAssistant) {
      toast({
        title: 'Daily limit reached',
        description: 'Upgrade to Stack Premium for unlimited Stack Assistant.',
        tone: 'warning',
      })
      return
    }

    const userMsg: ChatMessage = {
      id: uid('msg_'),
      role: 'user',
      text,
      ts: new Date().toISOString(),
    }
    pushChat(userMsg)
    recordAssistant(text)
    track('assistant', { query: text })
    setInput('')
    setPending(true)

    await new Promise((r) => setTimeout(r, 700))

    try {
      const reply = getAssistantReply(text, tools, categories, isPremium)
      pushChat({
        id: uid('msg_'),
        role: 'assistant',
        text: reply.text,
        ts: new Date().toISOString(),
        recs: reply.recs,
        options: reply.options,
        compareSlugs: reply.compareSlugs,
      })
    } catch {
      pushChat({
        id: uid('msg_'),
        role: 'assistant',
        text: 'Something went wrong while searching the database. Please try again.',
        ts: new Date().toISOString(),
      })
    } finally {
      setPending(false)
    }
  }

  // Autosend a query passed via ?q= (from search, cards, etc.)
  useEffect(() => {
    const initial = params.get('q')
    if (!initial || paramSent.current) return
    paramSent.current = true
    const next = new URLSearchParams(params)
    next.delete('q')
    setParams(next, { replace: true })
    void send(initial)
  }, [params, setParams]) // eslint-disable-line react-hooks/exhaustive-deps

  const saveTool = (slug: string, name: string) => {
    const result = toggleFavorite(slug)
    if (result === 'limit') {
      toast({ title: 'Favorites limit reached', description: 'Upgrade for unlimited favorites.', tone: 'warning' })
      return
    }
    toast({
      title: result === 'added' ? 'Added to My Stack' : 'Removed from My Stack',
      description: name,
      tone: result === 'added' ? 'success' : 'default',
    })
  }

  const compareTools = (slugs: string[]) => {
    if (!slugs.length) return
    const { limited } = setCompare(slugs)
    if (limited) {
      toast({ title: 'Limited comparison', description: 'Free plan compares two tools at a time.', tone: 'warning' })
    }
    navigate('/compare')
  }

  const compareOne = (slug: string) => {
    const res = addToCompare(slug)
    if (res === 'limit') {
      toast({ title: 'Comparison is full', description: 'Remove a tool or upgrade for four slots.', tone: 'warning' })
      return
    }
    toast({ title: 'Added to comparison', description: 'Open Compare from the tray below.', tone: 'success' })
  }

  return (
    <div className="wrap py-8 sm:py-12">
      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="flex min-h-[70vh] flex-col overflow-hidden rounded-2xl border border-line bg-panel/45 backdrop-blur-2xl">
          <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-violet/30 bg-violet/10 text-violet">
                <Sparkles size={15} />
              </span>
              <div>
                <p className="text-sm font-semibold text-ink">Stack Assistant</p>
                <p className="text-[11px] text-faint">Recommends only tools in the Stack database</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                clearChat()
                toast({ title: 'Conversation cleared' })
              }}
              disabled={messages.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-[11px] text-muted transition-colors hover:border-line-strong hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Eraser size={12} /> Clear
            </button>
          </header>

          <div className="flex-1 space-y-5 overflow-y-auto px-4 py-5 sm:px-5" aria-live="polite">
            {messages.length === 0 && !pending && (
              <div className="mx-auto max-w-md py-8 text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-violet/25 bg-violet/10 text-violet">
                  <Sparkles size={22} />
                </span>
                <h1 className="mt-4 text-xl font-semibold tracking-tight text-ink">
                  What are you trying to accomplish?
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Describe the job in plain language. I’ll search the directory, rank the best fits
                  and explain why — never inventing tools.
                </p>
              </div>
            )}

            {messages.map((m) => (
              <div key={m.id} className={m.role === 'user' ? 'flex justify-end' : 'flex justify-start'}>
                <div
                  className={
                    m.role === 'user'
                      ? 'msg-in max-w-[85%] rounded-2xl rounded-br-md border border-line bg-ink/[0.05] px-3.5 py-2.5 text-[13px] leading-relaxed text-ink'
                      : 'msg-in max-w-[92%] rounded-2xl rounded-bl-md border border-line bg-panel/80 px-3.5 py-3 text-[13px] leading-relaxed text-muted'
                  }
                >
                  <p className={m.role === 'assistant' ? 'whitespace-pre-wrap' : undefined}>{m.text}</p>

                  {m.recs && m.recs.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {m.recs.map((rec, i) => {
                        const tool = getTool(rec.slug)
                        if (!tool) return null
                        const medal = ['🥇', '🥈', '🥉'][i] ?? '•'
                        const saved = isFavorite(tool.slug)
                        return (
                          <div key={rec.slug} className="rounded-xl border border-line bg-ink/[0.02] p-3">
                            <div className="flex items-start gap-2.5">
                              <ToolLogo name={tool.name} size="sm" />
                              <div className="min-w-0">
                                <p className="flex items-center gap-1.5 text-[13px] font-semibold text-ink">
                                  <span aria-hidden="true">{medal}</span>
                                  <span className="truncate">{tool.name}</span>
                                </p>
                                <p className="mt-0.5 text-[11px] font-medium text-accent-soft">{rec.label}</p>
                                <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-muted">{rec.reason}</p>
                              </div>
                            </div>
                            <div className="mt-2.5 flex flex-wrap gap-1.5">
                              <Button to={`/ai/${tool.slug}`} size="sm" className="!h-7 !px-2.5 !text-[11px]">
                                View tool
                              </Button>
                              <button
                                type="button"
                                onClick={() => compareOne(tool.slug)}
                                className="inline-flex h-7 items-center gap-1 rounded-lg border border-line px-2 text-[11px] text-muted transition-colors hover:border-line-strong hover:text-ink"
                              >
                                <Scale size={11} /> Compare
                              </button>
                              <button
                                type="button"
                                onClick={() => saveTool(tool.slug, tool.name)}
                                className="inline-flex h-7 items-center gap-1 rounded-lg border border-line px-2 text-[11px] text-muted transition-colors hover:border-line-strong hover:text-ink"
                              >
                                <Heart size={11} className={saved ? 'fill-current text-[#ff7a9a]' : ''} />
                                {saved ? 'Saved' : 'Save'}
                              </button>
                            </div>
                          </div>
                        )
                      })}
                      {m.recs.length > 0 && (
                        <p className="pt-1 text-[10.5px] text-faint">
                          Recommendations are generated from the Stack directory, not the open web.
                        </p>
                      )}
                    </div>
                  )}

                  {m.compareSlugs && m.compareSlugs.length > 1 && (
                    <div className="mt-3 rounded-xl border border-accent/25 bg-accent/[0.06] p-3">
                      <p className="text-[12px] text-ink">
                        {m.compareSlugs.map((s) => getTool(s)?.name).filter(Boolean).join(' vs ')}
                      </p>
                      <Button
                        size="sm"
                        className="mt-2 !h-7 !px-2.5 !text-[11px]"
                        onClick={() => compareTools(m.compareSlugs ?? [])}
                      >
                        Open comparison <ArrowRight size={11} />
                      </Button>
                    </div>
                  )}

                  {m.options && m.options.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {m.options.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          disabled={!canUseAssistant}
                          onClick={() => void send(opt)}
                          className="rounded-full border border-line bg-ink/[0.02] px-2.5 py-1 text-[11px] text-muted transition-colors hover:border-accent/40 hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {pending && (
              <div className="flex justify-start">
                <div className="msg-in flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-line bg-panel/80 px-4 py-3">
                  <span className="typing-dot" />
                  <span className="typing-dot" style={{ animationDelay: '120ms' }} />
                  <span className="typing-dot" style={{ animationDelay: '240ms' }} />
                  <span className="ml-2 text-[11px] text-faint">Searching the Stack database…</span>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <div className="border-t border-line px-4 py-3 sm:px-5">
            {!isPremium && !canUseAssistant ? (
              <div className="rounded-xl border border-violet/25 bg-violet/[0.06] p-3">
                <p className="text-[13px] font-medium text-ink">
                  You’ve reached today’s free Stack Assistant limit ({limit}/{limit}).
                </p>
                <p className="mt-0.5 text-[11.5px] text-muted">
                  Upgrade to Stack Premium for unlimited AI discovery.
                </p>
                <Button to="/pricing" variant="premium" size="sm" className="mt-2">
                  Upgrade for $1 <ArrowRight size={13} />
                </Button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  void send(input)
                }}
                className="flex items-end gap-2"
              >
                <label htmlFor="assistant-input" className="sr-only">
                  Message Stack Assistant
                </label>
                <textarea
                  id="assistant-input"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault()
                      void send(input)
                    }
                  }}
                  rows={1}
                  placeholder="e.g. I need a free AI for creating presentations"
                  className="textarea max-h-32 min-h-[44px] flex-1 resize-none !rounded-xl"
                  disabled={pending}
                />
                <Button type="submit" disabled={pending || !input.trim()} className="!h-11 !w-11 !p-0" aria-label="Send message">
                  <Send size={16} />
                </Button>
              </form>
            )}
            <p className="mt-2 text-[10.5px] text-faint">
              Enter to send · Shift+Enter for a new line. Suggestions come from the directory only.
            </p>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="card p-4">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold tracking-[0.12em] text-faint uppercase">Usage today</p>
              {isPremium ? (
                <span className="badge badge-premium"><InfinityIcon size={10} /> Unlimited</span>
              ) : (
                <span className="text-[11px] text-muted">
                  {assistantUsedToday} / {limit} searches
                </span>
              )}
            </div>
            {isPremium ? (
              <p className="mt-2 text-[11.5px] leading-relaxed text-muted">
                Premium includes unlimited Stack Assistant within fair-use rate limits.
              </p>
            ) : (
              <>
                <div className="progress-track mt-3">
                  <div className="progress-fill" style={{ width: `${usagePct}%` }} />
                </div>
                <p className="mt-2 text-[11px] text-faint">
                  Free limit resets daily. Admins can configure this limit.
                </p>
                {!canUseAssistant && (
                  <Button to="/pricing" variant="premium" size="sm" className="mt-3 w-full">
                    Unlock unlimited
                  </Button>
                )}
              </>
            )}
          </div>

          <div className="card p-4">
            <p className="text-[11px] font-semibold tracking-[0.12em] text-faint uppercase">Suggested prompts</p>
            <div className="mt-2.5 flex flex-col gap-1.5">
              {SUGGESTED.map((s) => (
                <button
                  key={s}
                  type="button"
                  disabled={pending || !canUseAssistant}
                  onClick={() => void send(s)}
                  className="rounded-lg border border-line bg-ink/[0.015] px-2.5 py-2 text-left text-[12px] text-muted transition-colors hover:border-accent/35 hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {data.assistantHistory.length > 0 && (
            <div className="card p-4">
              <p className="text-[11px] font-semibold tracking-[0.12em] text-faint uppercase">Recent asks</p>
              <div className="mt-2 space-y-1">
                {data.assistantHistory.slice(0, 5).map((h, i) => (
                  <button
                    key={`${h.ts}-${i}`}
                    type="button"
                    disabled={pending || !canUseAssistant}
                    onClick={() => void send(h.q)}
                    className="block w-full truncate rounded px-1 py-1 text-left text-[12px] text-muted hover:text-ink disabled:opacity-40"
                  >
                    {h.q}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="card p-4">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.12em] text-faint uppercase">
              <Zap size={11} /> How it works
            </p>
            <ul className="mt-2 space-y-1.5 text-[11.5px] leading-relaxed text-muted">
              <li className="flex gap-1.5"><Check size={12} className="mt-0.5 shrink-0 text-success" /> Understands your goal</li>
              <li className="flex gap-1.5"><Check size={12} className="mt-0.5 shrink-0 text-success" /> Searches the Stack database</li>
              <li className="flex gap-1.5"><Check size={12} className="mt-0.5 shrink-0 text-success" /> Ranks and explains matches</li>
              <li className="flex gap-1.5"><Check size={12} className="mt-0.5 shrink-0 text-success" /> Never invents tools</li>
            </ul>
          </div>

          {!isPremium && (
            <div className="card border-violet/20 p-4">
              <p className="text-sm font-semibold text-ink">Go unlimited</p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-muted">
                Stack Premium removes the daily limit and unlocks the full directory.
              </p>
              <Button to="/premium" variant="premium" size="sm" className="mt-3 w-full">
                See Premium
              </Button>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}
