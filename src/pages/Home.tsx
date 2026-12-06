import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Check,
  Crown,
  Flame,
  Layers,
  MousePointerClick,
  Scale,
  Search,
  Sparkles,
  Target,
  Wand2,
} from 'lucide-react'
import { useData } from '@/contexts/DataContext'
import { useSeo } from '@/hooks/useSeo'
import { SearchBox } from '@/components/search/SearchBox'
import { CategoryCard } from '@/components/tools/CategoryCard'
import { ToolGrid } from '@/components/tools/ToolGrid'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { Reveal } from '@/components/ui/Reveal'
import { Button } from '@/components/ui/Button'
import { useMockLoading } from '@/hooks/useMockLoading'

const POPULAR = [
  'AI coding',
  'AI images',
  'AI video',
  'AI writing',
  'AI research',
  'AI for students',
  'AI marketing',
  'AI productivity',
]

const STEPS = [
  { icon: Search, title: 'Search', text: 'Describe the job in plain language, or browse by category.' },
  { icon: Sparkles, title: 'Ask', text: 'Stack Assistant turns your goal into ranked recommendations.' },
  { icon: Layers, title: 'Discover', text: 'See what each tool is genuinely good at — and what it isn’t.' },
  { icon: Scale, title: 'Compare', text: 'Put tools side by side: pricing, features, pros and cons.' },
  { icon: Target, title: 'Choose', text: 'Use Find My AI to match budget, platform and priorities.' },
  { icon: MousePointerClick, title: 'Visit', text: 'Leave for the official site with a clear, labeled redirect.' },
]

export function Home() {
  const { tools, categories, collections } = useData()
  const loading = useMockLoading('home', 180)
  useSeo({
    title: 'Stack by AI — Every AI. One Stack.',
    description:
      'Discover, compare and find the right AI tools for coding, creativity, business, education, productivity and more. Search the directory or ask Stack Assistant.',
    path: '/',
  })

  const trending = tools.filter((t) => t.trending)
  const featuredCollections = collections.slice(0, 4)
  const countFor = (slug: string) => tools.filter((t) => t.categories.includes(slug)).length

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="hero-atmos" aria-hidden="true" />
        <div className="hero-grid-bg" aria-hidden="true" />
        <div className="wrap relative pb-16 pt-14 sm:pt-20">
          <div className="mx-auto max-w-3xl text-center">
            <span className="fade-up inline-flex items-center gap-2 rounded-full border border-line-strong bg-ink/[0.03] px-3 py-1.5 text-[11px] font-medium text-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              {tools.length} curated AI tools · {categories.length} categories
            </span>

            <h1 className="fade-up mt-6 text-[42px] leading-[1.03] font-semibold tracking-[-0.03em] text-ink sm:text-6xl md:text-[72px]">
              Every AI.
              <br />
              <span className="text-gradient">One Stack.</span>
            </h1>

            <p className="fade-up mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-muted sm:text-base">
              Discover, compare and find the right AI tools for whatever you’re trying to
              accomplish — coding, creativity, business, education and more.
            </p>

            <div className="fade-up mx-auto mt-8 max-w-2xl">
              <SearchBox variant="hero" />
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-[11px]">
                <span className="text-faint">Popular:</span>
                {POPULAR.slice(0, 5).map((p) => (
                  <Link
                    key={p}
                    to={`/search?q=${encodeURIComponent(p)}`}
                    className="rounded-full border border-line px-2.5 py-1 text-muted transition-colors hover:border-line-strong hover:text-ink"
                  >
                    {p}
                  </Link>
                ))}
              </div>
            </div>

            <div className="fade-up mt-8 flex flex-wrap items-center justify-center gap-2.5">
              <Button to="/explore" size="lg">
                Explore AI <ArrowRight size={16} />
              </Button>
              <Button to="/assistant" variant="secondary" size="lg">
                <Sparkles size={16} className="text-violet" /> Ask Stack
              </Button>
            </div>

            <div className="fade-up mx-auto mt-12 grid max-w-lg grid-cols-3 gap-3 text-center">
              {[
                { value: tools.length, label: 'AI tools' },
                { value: categories.length, label: 'Categories' },
                { value: collections.length, label: 'Collections' },
              ].map((s) => (
                <div key={s.label} className="card px-3 py-3.5">
                  <p className="text-xl font-semibold tracking-tight text-ink">{s.value}</p>
                  <p className="mt-0.5 text-[11px] text-muted">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Popular searches (full row) */}
      <section className="wrap -mt-2">
        <Reveal>
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-ink/[0.015] p-3">
            <span className="px-1 text-[11px] font-semibold tracking-[0.12em] text-faint uppercase">
              Popular searches
            </span>
            {POPULAR.map((p) => (
              <Link
                key={p}
                to={`/search?q=${encodeURIComponent(p)}`}
                className="chip chip-sm !h-7"
              >
                {p}
              </Link>
            ))}
            <Link to="/trending" className="chip chip-sm !h-7 ml-auto">
              <Flame size={12} className="text-warn" /> Trending now
            </Link>
          </div>
        </Reveal>
      </section>

      {/* Categories */}
      <section className="wrap mt-20">
        <Reveal>
          <SectionHeading
            eyebrow="Browse"
            title="Explore AI by category"
            description="Sixteen focused categories, so you can start from the problem rather than the brand name."
            action={
              <Button to="/categories" variant="ghost" size="sm">
                All categories <ArrowRight size={14} />
              </Button>
            }
          />
        </Reveal>
        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
          {categories.map((c, i) => (
            <Reveal key={c.slug} delay={Math.min(i * 25, 200)}>
              <CategoryCard category={c} count={countFor(c.slug)} className="h-full" />
            </Reveal>
          ))}
        </div>
      </section>

      {/* Trending */}
      <section className="wrap mt-24">
        <Reveal>
          <SectionHeading
            eyebrow="Hot right now"
            title={
              <span className="inline-flex items-center gap-2">
                <Flame size={22} className="text-warn" /> Trending on Stack
              </span>
            }
            description="Tools getting the most attention across the directory. Sponsored placement is always labeled and never changes the ordering logic."
            action={
              <Button to="/trending" variant="ghost" size="sm">
                View trending <ArrowRight size={14} />
              </Button>
            }
          />
        </Reveal>
        <div className="mt-6">
          <ToolGrid tools={trending} loading={loading} skeletonCount={6} />
        </div>
      </section>

      {/* Assistant + finder */}
      <section className="wrap mt-24">
        <div className="grid gap-4 lg:grid-cols-[1.35fr_1fr]">
          <Reveal>
            <div className="card relative h-full overflow-hidden p-6 sm:p-8">
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'radial-gradient(500px 260px at 100% 0%, rgba(139,92,246,0.14), transparent 70%), radial-gradient(420px 220px at 0% 100%, rgba(61,126,255,0.1), transparent 70%)',
                }}
              />
              <div className="relative">
                <span className="badge badge-premium">
                  <Sparkles size={11} /> Stack Assistant
                </span>
                <h2 className="mt-4 text-2xl font-semibold tracking-tight text-ink sm:text-[28px]">
                  Tell Stack what you want to accomplish.
                </h2>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
                  Describe the job — “I need an AI that can create professional YouTube videos” — and
                  get ranked tools from our database, with reasons and next steps.
                </p>

                <div className="mt-6 space-y-2.5">
                  <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md border border-line bg-ink/[0.045] px-3.5 py-2.5 text-[13px] text-ink">
                    I need an AI that can create professional YouTube videos.
                  </div>
                  <div className="w-fit max-w-[90%] rounded-2xl rounded-bl-md border border-line bg-panel/80 px-3.5 py-3 text-[13px] text-muted">
                    <p className="mb-2 text-ink">I found strong matches for video creation:</p>
                    <div className="space-y-1.5">
                      <p>🥇 <span className="font-medium text-ink">Runway</span> — creative AI video generation</p>
                      <p>🥈 <span className="font-medium text-ink">HeyGen</span> — AI presenters and avatars</p>
                      <p>🥉 <span className="font-medium text-ink">Pika</span> — short-form creative clips</p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-2">
                  <Button to="/assistant" variant="premium" size="sm">
                    Open Stack Assistant <ArrowRight size={14} />
                  </Button>
                  <Button to="/find-my-ai" variant="secondary" size="sm">
                    <Wand2 size={14} /> Find My AI
                  </Button>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={80}>
            <div className="card flex h-full flex-col p-6 sm:p-8">
              <span className="badge badge-free w-fit">
                <Check size={11} /> 4 quick questions
              </span>
              <h2 className="mt-4 text-2xl font-semibold tracking-tight text-ink">Find My AI</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Answer four questions about your task, budget, priorities and platform. Get a
                three-tool starting stack with an explanation for every pick.
              </p>
              <ol className="mt-5 space-y-3 text-[13px] text-muted">
                {['What do you need AI for?', 'What’s your budget?', 'What matters most?', 'Where will you use it?'].map(
                  (q, i) => (
                    <li key={q} className="flex items-center gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-line bg-ink/[0.03] text-[11px] font-semibold text-ink">
                        {i + 1}
                      </span>
                      {q}
                    </li>
                  ),
                )}
              </ol>
              <div className="mt-auto pt-6">
                <Button to="/find-my-ai" variant="secondary" className="w-full">
                  Build my stack <ArrowRight size={15} />
                </Button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Collections */}
      <section className="wrap mt-24">
        <Reveal>
          <SectionHeading
            eyebrow="Curated"
            title="Stack collections"
            description="Curated starting points for a role or goal — not just a list of logos."
            action={
              <Button to="/collections" variant="ghost" size="sm">
                All collections <ArrowRight size={14} />
              </Button>
            }
          />
        </Reveal>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {featuredCollections.map((c, i) => (
            <Reveal key={c.slug} delay={i * 50}>
              <Link
                to={`/collections/${c.slug}`}
                className="card card-lift group relative flex h-full flex-col overflow-hidden p-5"
              >
                <div
                  className="pointer-events-none absolute inset-0 opacity-60"
                  style={{
                    background: `radial-gradient(240px 140px at 100% 0%, ${c.colors[0]}20, transparent 70%)`,
                  }}
                />
                <div className="relative flex items-center gap-2">
                  <span
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-sm"
                    style={{ background: `linear-gradient(145deg, ${c.colors[0]}2a, ${c.colors[1]}1c)` }}
                  >
                    <Layers size={15} className="text-ink" />
                  </span>
                  {c.premiumOnly && <span className="badge badge-premium"><Crown size={10} /> Premium</span>}
                  <span className="ml-auto text-[10px] text-faint">{c.toolSlugs.length} tools</span>
                </div>
                <h3 className="relative mt-3.5 text-[15px] font-semibold text-ink">{c.title}</h3>
                <p className="relative mt-1 line-clamp-3 text-[12.5px] leading-relaxed text-muted">
                  {c.description}
                </p>
                <span className="relative mt-4 text-[12px] font-medium text-accent-soft opacity-80 transition-opacity group-hover:opacity-100">
                  View collection →
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="wrap mt-24">
        <Reveal>
          <SectionHeading
            eyebrow="How it works"
            title="Search → Ask → Discover → Compare → Choose → Visit"
            description="One connected flow. Every step leads naturally to the next — no dead ends."
          />
        </Reveal>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {STEPS.map((s, i) => (
            <Reveal key={s.title} delay={i * 40}>
              <div className="card flex items-start gap-3.5 p-5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line bg-ink/[0.03] text-accent-soft">
                  <s.icon size={16} />
                </span>
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.16em] text-faint uppercase">
                    Step {i + 1}
                  </p>
                  <h3 className="mt-0.5 text-sm font-semibold text-ink">{s.title}</h3>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-muted">{s.text}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Premium */}
      <section className="wrap mt-24">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl border border-violet/25 p-7 sm:p-10">
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(700px 320px at 80% -20%, rgba(139,92,246,0.28), transparent 70%), radial-gradient(500px 280px at 10% 120%, rgba(61,126,255,0.16), transparent 70%), #0a0c13',
              }}
            />
            <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <span className="badge badge-premium">
                  <Crown size={11} /> Stack Premium
                </span>
                <h2 className="mt-4 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                  Unlock your full AI stack.
                </h2>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
                  Full directory, unlimited Stack Assistant, advanced comparisons and premium
                  collections. $1/month, cancel anytime.
                </p>
                <p className="mt-3 max-w-xl text-[11px] leading-relaxed text-faint">
                  Premium unlocks Stack by AI features only. It does not include paid third-party
                  subscriptions such as ChatGPT Plus or Midjourney.
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-start gap-2">
                <Button to="/pricing" variant="premium" size="lg">
                  Upgrade for $1 <ArrowRight size={16} />
                </Button>
                <Link to="/premium" className="text-xs text-muted hover:text-ink">
                  See what’s included →
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  )
}
