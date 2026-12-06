import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, Gauge, RotateCcw, Scale, Sparkles, Target, Wallet, MonitorSmartphone, Heart } from 'lucide-react'
import type { FinderAnswers, FinderPick } from '@/services/finderService'
import { findStack } from '@/services/finderService'
import { useData } from '@/contexts/DataContext'
import { useAuth } from '@/contexts/AuthContext'
import { useUserData } from '@/contexts/UserDataContext'
import { useToast } from '@/contexts/ToastContext'
import { useSeo } from '@/hooks/useSeo'
import { track } from '@/services/analyticsService'
import { cn } from '@/utils/cn'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { ToolLogo } from '@/components/ui/ToolLogo'

const STEPS = [
  { key: 'need', title: 'What do you need AI for?', hint: 'Pick the category closest to your task.' },
  { key: 'budget', title: 'What’s your budget?', hint: 'We’ll prioritise tools that fit it.' },
  { key: 'priority', title: 'What matters most?', hint: 'This changes how picks are ranked.' },
  { key: 'platform', title: 'Where will you use it?', hint: 'Helps match the right platform support.' },
] as const

const BUDGETS: { value: FinderAnswers['budget']; label: string; text: string }[] = [
  { value: 'free', label: 'Free', text: 'Only tools with a usable free plan' },
  { value: 'under10', label: 'Under $10', text: 'Free or entry plans up to $10' },
  { value: 'under25', label: 'Under $25', text: 'Free or entry plans up to $25' },
  { value: 'any', label: 'Any price', text: 'Quality first, price flexible' },
]

const PRIORITIES: { value: FinderAnswers['priority']; label: string; text: string; icon: typeof Gauge }[] = [
  { value: 'quality', label: 'Quality', text: 'Best output and reliability', icon: Target },
  { value: 'speed', label: 'Speed', text: 'Fast, efficient workflows', icon: Gauge },
  { value: 'price', label: 'Price', text: 'Lowest cost to start', icon: Wallet },
  { value: 'ease', label: 'Ease of use', text: 'Simple, beginner-friendly', icon: Check },
  { value: 'features', label: 'Features', text: 'Depth and integrations', icon: Sparkles },
]

const PLATFORMS = [
  { value: 'any', label: 'Anywhere' },
  { value: 'web', label: 'Web browser' },
  { value: 'ios', label: 'iPhone / iPad' },
  { value: 'android', label: 'Android' },
  { value: 'windows', label: 'Windows' },
  { value: 'mac', label: 'macOS' },
]

export function FindMyAI() {
  const { tools, categories } = useData()
  const { isPremium } = useAuth()
  const { isFavorite, toggleFavorite, addToCompare } = useUserData()
  const { toast } = useToast()
  const [stage, setStage] = useState(0)
  const [generating, setGenerating] = useState(false)
  const [answers, setAnswers] = useState<Partial<FinderAnswers>>({})
  const [picks, setPicks] = useState<FinderPick[] | null>(null)

  useSeo({
    title: 'Find My AI',
    description:
      'Answer four quick questions and get a personalised three-tool AI stack with reasons for every pick.',
    path: '/find-my-ai',
  })

  const canContinue =
    stage === 0
      ? Boolean(answers.need)
      : stage === 1
        ? Boolean(answers.budget)
        : stage === 2
          ? Boolean(answers.priority)
          : Boolean(answers.platform)

  const generate = () => {
    if (!answers.need || !answers.budget || !answers.priority || !answers.platform) return
    setGenerating(true)
    setTimeout(() => {
      const result = findStack(tools, categories, isPremium, answers as FinderAnswers)
      setPicks(result)
      track('finder_complete', { detail: JSON.stringify(answers) })
      setGenerating(false)
      setStage(4)
    }, 650)
  }

  const restart = () => {
    setAnswers({})
    setPicks(null)
    setStage(0)
  }

  const save = (slug: string, name: string) => {
    const res = toggleFavorite(slug)
    if (res === 'limit') {
      toast({ title: 'Favorites limit reached', description: 'Upgrade for unlimited favorites.', tone: 'warning' })
      return
    }
    toast({ title: res === 'added' ? 'Added to My Stack' : 'Removed from My Stack', description: name, tone: res === 'added' ? 'success' : 'default' })
  }

  const compare = (slug: string) => {
    const res = addToCompare(slug)
    if (res === 'limit') {
      toast({ title: 'Comparison is full', description: 'Free plan compares two tools at a time.', tone: 'warning' })
      return
    }
    toast({ title: 'Added to comparison', tone: 'success' })
  }

  return (
    <div className="wrap py-10 sm:py-14">
      <header className="mx-auto max-w-2xl text-center">
        <p className="eyebrow justify-center">Personalised</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Find My AI</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Four quick questions. A three-tool starting stack with an explanation for every pick —
          pulled strictly from the directory.
        </p>
      </header>

      <div className="mx-auto mt-8 max-w-2xl">
        {stage < 4 && (
          <>
            <div className="mb-5 flex items-center gap-2" aria-label="Progress">
              {STEPS.map((s, i) => (
                <div key={s.key} className="flex flex-1 items-center gap-2">
                  <span
                    className={cn(
                      'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[10px] font-semibold',
                      i < stage
                        ? 'border-success/40 bg-success/15 text-success'
                        : i === stage
                          ? 'border-accent/50 bg-accent/15 text-accent-soft'
                          : 'border-line text-faint',
                    )}
                  >
                    {i < stage ? <Check size={11} /> : i + 1}
                  </span>
                  {i < STEPS.length - 1 && <span className={cn('h-px flex-1', i < stage ? 'bg-success/30' : 'bg-line')} />}
                </div>
              ))}
            </div>

            <div className="card p-5 sm:p-7">
              <p className="text-[11px] font-semibold tracking-[0.12em] text-faint uppercase">
                Step {stage + 1} of 4
              </p>
              <h2 className="mt-1.5 text-xl font-semibold tracking-tight text-ink">{STEPS[stage].title}</h2>
              <p className="mt-1 text-[12.5px] text-muted">{STEPS[stage].hint}</p>

              <div className="mt-5">
                {stage === 0 && (
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {categories.map((c) => {
                      const active = answers.need === c.slug
                      return (
                        <button
                          key={c.slug}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setAnswers({ ...answers, need: c.slug })}
                          className={cn(
                            'flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-[12.5px] transition-colors',
                            active
                              ? 'border-accent/50 bg-accent/10 text-ink'
                              : 'border-line bg-ink/[0.015] text-muted hover:border-line-strong hover:text-ink',
                          )}
                        >
                          <span aria-hidden="true">{c.emoji}</span> {c.name}
                        </button>
                      )
                    })}
                  </div>
                )}

                {stage === 1 && (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {BUDGETS.map((b) => {
                      const active = answers.budget === b.value
                      return (
                        <button
                          key={b.value}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setAnswers({ ...answers, budget: b.value })}
                          className={cn(
                            'rounded-xl border p-3.5 text-left transition-colors',
                            active ? 'border-accent/50 bg-accent/10' : 'border-line bg-ink/[0.015] hover:border-line-strong',
                          )}
                        >
                          <p className="text-sm font-semibold text-ink">{b.label}</p>
                          <p className="mt-0.5 text-[11.5px] text-muted">{b.text}</p>
                        </button>
                      )
                    })}
                  </div>
                )}

                {stage === 2 && (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {PRIORITIES.map((p) => {
                      const active = answers.priority === p.value
                      return (
                        <button
                          key={p.value}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setAnswers({ ...answers, priority: p.value })}
                          className={cn(
                            'flex items-start gap-2.5 rounded-xl border p-3.5 text-left transition-colors',
                            active ? 'border-accent/50 bg-accent/10' : 'border-line bg-ink/[0.015] hover:border-line-strong',
                          )}
                        >
                          <p.icon size={16} className={active ? 'text-accent-soft' : 'text-faint'} />
                          <span>
                            <span className="block text-sm font-semibold text-ink">{p.label}</span>
                            <span className="mt-0.5 block text-[11.5px] text-muted">{p.text}</span>
                          </span>
                        </button>
                      )
                    })}
                  </div>
                )}

                {stage === 3 && (
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {PLATFORMS.map((p) => {
                      const active = answers.platform === p.value
                      return (
                        <button
                          key={p.value}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setAnswers({ ...answers, platform: p.value })}
                          className={cn(
                            'flex items-center gap-2 rounded-xl border px-3 py-3 text-[12.5px] transition-colors',
                            active
                              ? 'border-accent/50 bg-accent/10 text-ink'
                              : 'border-line bg-ink/[0.015] text-muted hover:border-line-strong hover:text-ink',
                          )}
                        >
                          <MonitorSmartphone size={14} className="shrink-0" /> {p.label}
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-line pt-4">
                <button
                  type="button"
                  onClick={() => setStage((s) => Math.max(0, s - 1))}
                  disabled={stage === 0}
                  className="btn btn-ghost btn-sm disabled:opacity-40"
                >
                  <ArrowLeft size={14} /> Back
                </button>
                {stage < 3 ? (
                  <Button onClick={() => setStage((s) => s + 1)} disabled={!canContinue}>
                    Continue <ArrowRight size={14} />
                  </Button>
                ) : (
                  <Button onClick={generate} disabled={!canContinue} loading={generating}>
                    {!generating && <Sparkles size={15} />}
                    {generating ? 'Building your stack…' : 'Generate my stack'}
                  </Button>
                )}
              </div>
            </div>
          </>
        )}

        {stage === 4 && picks && (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="eyebrow">Your AI stack</p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink">
                  {categories.find((c) => c.slug === answers.need)?.name} ·{' '}
                  {BUDGETS.find((b) => b.value === answers.budget)?.label}
                </h2>
              </div>
              <Button variant="secondary" size="sm" onClick={restart}>
                <RotateCcw size={14} /> Start over
              </Button>
            </div>

            {picks.length === 0 ? (
              <div className="mt-6">
                <EmptyState
                  icon={Target}
                  title="No tools fit those constraints"
                  description="Try a larger budget or a different category — or ask Stack Assistant for closest alternatives."
                  action={
                    <div className="flex gap-2">
                      <Button variant="secondary" onClick={restart}>Adjust answers</Button>
                      <Button to="/assistant">Ask Stack Assistant</Button>
                    </div>
                  }
                />
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                {picks.map((pick, i) => {
                  const label = pick.role === 'best' ? 'Best match' : pick.role === 'alternative' ? 'Alternative' : 'Budget choice'
                  const medal = ['🥇', '🥈', '🥉'][i] ?? '•'
                  const saved = isFavorite(pick.tool.slug)
                  return (
                    <div key={pick.tool.id} className="card p-5">
                      <div className="flex items-start gap-3">
                        <span className="text-lg" aria-hidden="true">{medal}</span>
                        <ToolLogo name={pick.tool.name} size="md" />
                        <div className="min-w-0 flex-1">
                          <p className="text-[10px] font-semibold tracking-[0.14em] text-accent-soft uppercase">{label}</p>
                          <Link to={`/ai/${pick.tool.slug}`} className="mt-0.5 block max-w-full text-left">
                            <span className="text-base font-semibold text-ink hover:underline">{pick.tool.name}</span>
                          </Link>
                          <p className="text-[12px] text-muted">{pick.tool.tagline}</p>
                          <p className="mt-2 text-[12.5px] leading-relaxed text-muted">{pick.reason}</p>
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            <Button to={`/ai/${pick.tool.slug}`} size="sm" className="!h-7 !px-2.5 !text-[11px]">
                              View tool
                            </Button>
                            <button
                              type="button"
                              onClick={() => compare(pick.tool.slug)}
                              className="inline-flex h-7 items-center gap-1 rounded-lg border border-line px-2 text-[11px] text-muted hover:border-line-strong hover:text-ink"
                            >
                              <Scale size={11} /> Compare
                            </button>
                            <button
                              type="button"
                              onClick={() => save(pick.tool.slug, pick.tool.name)}
                              className="inline-flex h-7 items-center gap-1 rounded-lg border border-line px-2 text-[11px] text-muted hover:border-line-strong hover:text-ink"
                            >
                              <Heart size={11} className={saved ? 'fill-current text-[#ff7a9a]' : ''} />
                              {saved ? 'Saved' : 'Save'}
                            </button>
                          </div>
                        </div>
                        <div className="hidden shrink-0 text-right sm:block">
                          <p className="text-sm font-semibold text-ink">{pick.tool.priceFrom}</p>
                          <p className="text-[10px] text-faint">{pick.tool.freePlan ? 'Free plan' : 'Paid'}</p>
                        </div>
                      </div>
                    </div>
                  )
                })}
                <p className="pt-2 text-[11px] leading-relaxed text-faint">
                  {isPremium
                    ? 'Premium results include the full directory.'
                    : 'Free results exclude premium-only tools. Upgrade to Stack Premium for the complete directory.'}{' '}
                  Ratings referenced here are demo seed data.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
