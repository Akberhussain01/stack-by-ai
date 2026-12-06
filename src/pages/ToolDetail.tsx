import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  ChevronRight,
  CircleCheck,
  CircleX,
  ExternalLink,
  Heart,
  Info,
  Link2,
  LockKeyhole,
  Scale,
  ShieldCheck,
  Star,
  Trash2,
} from 'lucide-react'
import { useData } from '@/contexts/DataContext'
import { useAuth } from '@/contexts/AuthContext'
import { useUserData } from '@/contexts/UserDataContext'
import { useToast } from '@/contexts/ToastContext'
import { useSeo } from '@/hooks/useSeo'
import { track } from '@/services/analyticsService'
import { formatDate } from '@/utils/format'
import { uid } from '@/services/storage'
import { ToolLogo } from '@/components/ui/ToolLogo'
import { ChoiceBadge, PremiumBadge, PricingBadge, SponsoredBadge, TrendBadge } from '@/components/ui/Badge'
import { Rating, StarRow } from '@/components/ui/Rating'
import { Button } from '@/components/ui/Button'
import { PremiumLock } from '@/components/ui/PremiumLock'
import { ToolGrid } from '@/components/tools/ToolGrid'
import { EmptyState } from '@/components/ui/EmptyState'
import { NotFound } from './NotFound'

const PLATFORM_LABELS: Record<string, string> = {
  web: 'Web',
  ios: 'iOS',
  android: 'Android',
  windows: 'Windows',
  mac: 'macOS',
  linux: 'Linux',
  api: 'API',
  browser: 'Browser extension',
  discord: 'Discord',
}

export function ToolDetail() {
  const { slug = '' } = useParams()
  const { getTool, getCategory, categories, tools, reviews, upsertReview, deleteReview } = useData()
  const { user, isAuthenticated, isPremium } = useAuth()
  const { isFavorite, inCompare, toggleFavorite, addToCompare, removeFromCompare, recordRecent } =
    useUserData()
  const { toast } = useToast()
  const tool = getTool(slug)

  useSeo({
    title: tool ? `${tool.name} — AI tool` : 'Tool not found',
    description: tool?.tagline,
    path: `/ai/${slug}`,
  })

  useEffect(() => {
    if (!tool) return
    track('tool_view', { toolSlug: tool.slug })
    recordRecent(tool.slug)
  }, [tool?.slug]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!tool) return
    const category = categories.find((c) => c.slug === tool.categories[0])
    const data = {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: tool.name,
      description: tool.description,
      applicationCategory: category?.name ?? 'AI Tool',
      operatingSystem: tool.platforms.map((p) => PLATFORM_LABELS[p] ?? p).join(', '),
      url: tool.officialUrl,
    }
    const el = document.createElement('script')
    el.type = 'application/ld+json'
    el.id = 'tool-structured-data'
    el.textContent = JSON.stringify(data)
    document.head.appendChild(el)
    return () => el.remove()
  }, [tool?.slug]) // eslint-disable-line react-hooks/exhaustive-deps

  const existingReview = useMemo(
    () => reviews.find((r) => r.toolSlug === slug && r.userId === user?.id),
    [reviews, slug, user?.id],
  )
  const [rating, setRating] = useState(existingReview?.rating ?? 5)
  const [text, setText] = useState(existingReview?.text ?? '')

  useEffect(() => {
    setRating(existingReview?.rating ?? 5)
    setText(existingReview?.text ?? '')
  }, [existingReview?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!tool) return <NotFound />

  const locked = tool.premiumOnly && !isPremium
  const saved = isFavorite(tool.slug)
  const comparing = inCompare(tool.slug)
  const toolReviews = reviews
    .filter((r) => r.toolSlug === tool.slug)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const similar = tools
    .filter((t) => t.slug !== tool.slug && t.categories.some((c) => tool.categories.includes(c)))
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 3)

  const handleSave = () => {
    const result = toggleFavorite(tool.slug)
    if (result === 'limit') {
      toast({
        title: 'Free favorites limit reached',
        description: 'Upgrade to Stack Premium for unlimited favorites.',
        tone: 'warning',
      })
      return
    }
    toast({
      title: result === 'added' ? 'Added to My Stack' : 'Removed from My Stack',
      description: result === 'added' ? `${tool.name} was saved.` : `${tool.name} was removed.`,
      tone: result === 'added' ? 'success' : 'default',
    })
  }

  const handleCompare = () => {
    if (comparing) {
      removeFromCompare(tool.slug)
      toast({ title: 'Removed from comparison', description: `${tool.name} was removed.` })
      return
    }
    const result = addToCompare(tool.slug)
    if (result === 'limit') {
      toast({
        title: 'Comparison is full',
        description: 'Free accounts compare two tools at a time. Upgrade for up to four.',
        tone: 'warning',
      })
      return
    }
    toast({ title: 'Added to comparison', description: 'Open Compare when you’re ready.', tone: 'success' })
  }

  const submitReview = (e: FormEvent) => {
    e.preventDefault()
    if (!user) return
    if (!text.trim()) {
      toast({ title: 'Write a short review first', tone: 'warning' })
      return
    }
    upsertReview({
      id: existingReview?.id ?? uid('rev_'),
      toolSlug: tool.slug,
      userId: user.id,
      userName: user.name,
      rating,
      text: text.trim(),
      createdAt: existingReview?.createdAt ?? new Date().toISOString(),
    })
    track('review_add', { toolSlug: tool.slug })
    toast({
      title: existingReview ? 'Review updated' : 'Review published',
      description: 'Thanks for helping other users choose well.',
      tone: 'success',
    })
  }

  const primaryCategory = getCategory(tool.categories[0])

  return (
    <div className="wrap py-8 sm:py-12">
      <nav className="flex flex-wrap items-center gap-1.5 text-xs text-faint" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-ink">Home</Link>
        <ChevronRight size={12} />
        <Link to="/explore" className="hover:text-ink">Explore</Link>
        {primaryCategory && (
          <>
            <ChevronRight size={12} />
            <Link to={`/category/${primaryCategory.slug}`} className="hover:text-ink">
              {primaryCategory.name}
            </Link>
          </>
        )}
        <ChevronRight size={12} />
        <span className="text-muted">{tool.name}</span>
      </nav>

      <header className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex items-start gap-4">
          <ToolLogo name={tool.name} size="xl" />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-[34px]">
                {tool.name}
              </h1>
              {tool.sponsored && <SponsoredBadge />}
              {tool.trending && <TrendBadge />}
              {tool.editorsChoice && <ChoiceBadge />}
              {tool.premiumOnly && <PremiumBadge />}
            </div>
            <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted">{tool.tagline}</p>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
              <Rating value={tool.rating} count={tool.reviewCount} />
              <PricingBadge pricing={tool.pricing} />
              {tool.freePlan && (
                <span className="inline-flex items-center gap-1 text-xs text-success">
                  <Check size={12} /> Free plan available
                </span>
              )}
              {tool.affiliateUrl && tool.affiliateEnabled && (
                <span className="inline-flex items-center gap-1 text-[11px] text-faint">
                  <Link2 size={11} /> Affiliate link
                </span>
              )}
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {tool.categories.map((slugKey) => {
                const c = getCategory(slugKey)
                return c ? (
                  <Link
                    key={slugKey}
                    to={`/category/${c.slug}`}
                    className="tag hover:border-line-strong hover:text-ink"
                  >
                    {c.emoji} {c.name}
                  </Link>
                ) : null
              })}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2 lg:flex-col lg:items-stretch">
          {locked ? (
            <Button to="/pricing" variant="premium">
              <LockKeyhole size={15} /> Unlock to visit
            </Button>
          ) : (
            <Button to={`/go/${tool.slug}`}>
              Visit website <ExternalLink size={15} />
            </Button>
          )}
          <Button variant="secondary" onClick={handleSave}>
            <Heart size={15} className={saved ? 'fill-current text-[#ff7a9a]' : ''} />
            {saved ? 'Saved' : 'Save'}
          </Button>
          <Button variant="ghost" onClick={handleCompare}>
            <Scale size={15} className={comparing ? 'text-accent-soft' : ''} />
            {comparing ? 'In comparison' : 'Compare'}
          </Button>
        </div>
      </header>

      {locked ? (
        <div className="mt-8">
          <PremiumLock
            title="Premium AI tool"
            description={`${tool.name} is part of the full Stack Premium directory. Unlock Stack Premium to explore this tool.`}
          />
          <p className="mt-3 max-w-xl text-[11px] leading-relaxed text-faint">
            Stack Premium unlocks Stack by AI features only. Access to {tool.name} itself is
            governed by that provider’s own plans and terms.
          </p>
          {similar.length > 0 && (
            <section className="mt-12">
              <h2 className="text-lg font-semibold text-ink">Similar AI you can preview</h2>
              <div className="mt-4">
                <ToolGrid tools={similar} />
              </div>
            </section>
          )}
        </div>
      ) : (
        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_320px]">
          <div className="min-w-0 space-y-10">
            <section>
              <h2 className="text-lg font-semibold text-ink">Overview</h2>
              <p className="prose-lite mt-3 text-sm leading-relaxed text-muted">{tool.description}</p>
            </section>

            {tool.features.length > 0 && (
              <section>
                <h2 className="text-lg font-semibold text-ink">Key features</h2>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {tool.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-muted">
                      <BadgeCheck size={15} className="mt-0.5 shrink-0 text-accent-soft" /> {f}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section className="grid gap-4 sm:grid-cols-2">
              <div className="card p-5">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <CircleCheck size={15} className="text-success" /> Pros
                </h3>
                <ul className="mt-3 space-y-2">
                  {tool.pros.map((p) => (
                    <li key={p} className="text-[13px] leading-relaxed text-muted">
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="card p-5">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <CircleX size={15} className="text-danger" /> Cons
                </h3>
                <ul className="mt-3 space-y-2">
                  {tool.cons.map((c) => (
                    <li key={c} className="text-[13px] leading-relaxed text-muted">
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {tool.useCases.length > 0 && (
              <section>
                <h2 className="text-lg font-semibold text-ink">Best for</h2>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {tool.useCases.map((u) => (
                    <Link key={u} to={`/search?q=${encodeURIComponent(u)}`} className="tag hover:border-line-strong hover:text-ink">
                      {u}
                    </Link>
                  ))}
                </div>
              </section>
            )}

            <section>
              <div className="flex items-end justify-between gap-3">
                <h2 className="text-lg font-semibold text-ink">Reviews</h2>
                <span className="text-[11px] text-faint">
                  {toolReviews.length} community review{toolReviews.length === 1 ? '' : 's'}
                </span>
              </div>

              {toolReviews.length === 0 ? (
                <div className="mt-4">
                  <EmptyState
                    compact
                    icon={Star}
                    title="No community reviews yet"
                    description="Be the first to share how this tool works for you. Reviews require an account."
                  />
                </div>
              ) : (
                <ul className="mt-4 space-y-3">
                  {toolReviews.map((r) => (
                    <li key={r.id} className="card p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-medium text-ink">{r.userName}</p>
                          <p className="text-[11px] text-faint">{formatDate(r.createdAt)}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <StarRow value={r.rating} size={12} />
                          {user?.id === r.userId && (
                            <button
                              type="button"
                              aria-label="Delete your review"
                              className="text-faint transition-colors hover:text-danger"
                              onClick={() => {
                                deleteReview(r.id)
                                toast({ title: 'Review deleted' })
                              }}
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="mt-2.5 text-[13px] leading-relaxed text-muted">{r.text}</p>
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-5">
                {isAuthenticated ? (
                  <form onSubmit={submitReview} className="card p-5">
                    <p className="text-sm font-semibold text-ink">
                      {existingReview ? 'Edit your review' : 'Write a review'}
                    </p>
                    <div className="mt-3 flex items-center gap-1.5" role="group" aria-label="Rating">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <button
                          key={i}
                          type="button"
                          aria-label={`${i} star${i === 1 ? '' : 's'}`}
                          aria-pressed={rating === i}
                          onClick={() => setRating(i)}
                          className="rounded p-0.5 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
                        >
                          <Star
                            size={20}
                            className={i <= rating ? 'fill-warn text-warn' : 'text-line-strong'}
                          />
                        </button>
                      ))}
                      <span className="ml-2 text-xs text-muted">{rating} / 5</span>
                    </div>
                    <label htmlFor="review-text" className="sr-only">
                      Your review
                    </label>
                    <textarea
                      id="review-text"
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      rows={3}
                      placeholder="What did you use it for? What worked, what didn’t?"
                      className="textarea mt-3"
                    />
                    <div className="mt-3 flex items-center gap-2">
                      <Button type="submit" size="sm">
                        {existingReview ? 'Update review' : 'Publish review'}
                      </Button>
                      <span className="text-[11px] text-faint">
                        One review per account · editable anytime
                      </span>
                    </div>
                  </form>
                ) : (
                  <div className="card flex flex-wrap items-center justify-between gap-3 p-5">
                    <p className="text-sm text-muted">
                      Sign in to rate {tool.name} and share your experience.
                    </p>
                    <div className="flex gap-2">
                      <Button to={`/login?next=/ai/${tool.slug}`} variant="secondary" size="sm">
                        Log in
                      </Button>
                      <Button to={`/signup?next=/ai/${tool.slug}`} size="sm">
                        Create account
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </section>

            {similar.length > 0 && (
              <section>
                <div className="flex items-end justify-between">
                  <h2 className="text-lg font-semibold text-ink">Similar AI</h2>
                  <Link to={`/category/${tool.categories[0]}`} className="text-xs text-muted hover:text-ink">
                    More in category →
                  </Link>
                </div>
                <div className="mt-4">
                  <ToolGrid tools={similar} skeletonCount={3} />
                </div>
              </section>
            )}
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <div className="card p-5">
              <p className="text-[11px] font-semibold tracking-[0.12em] text-faint uppercase">
                Pricing
              </p>
              <p className="mt-2 text-2xl font-semibold tracking-tight text-ink">{tool.priceFrom}</p>
              <p className="mt-1 text-xs text-muted">
                {tool.pricing === 'free'
                  ? 'Free to use'
                  : tool.pricing === 'freemium'
                    ? 'Free plan available · paid upgrades'
                    : 'Paid product'}
              </p>
              <div className="mt-4 space-y-2 border-t border-line pt-4 text-[12.5px]">
                <div className="flex justify-between gap-3">
                  <span className="text-faint">Platforms</span>
                  <span className="text-right text-muted">
                    {tool.platforms.map((p) => PLATFORM_LABELS[p] ?? p).join(', ')}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-faint">Rating</span>
                  <span className="text-muted">{tool.rating.toFixed(1)} / 5 (demo data)</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-faint">Category</span>
                  <span className="text-right text-muted">
                    {tool.categories
                      .map((c) => getCategory(c)?.name)
                      .filter(Boolean)
                      .join(', ')}
                  </span>
                </div>
              </div>
              {locked ? (
                <Button to="/pricing" variant="premium" className="mt-4 w-full" size="sm">
                  Unlock with Premium
                </Button>
              ) : (
                <Button to={`/go/${tool.slug}`} className="mt-4 w-full" size="sm">
                  Visit website <ExternalLink size={14} />
                </Button>
              )}
              <p className="mt-3 flex items-start gap-1.5 text-[10.5px] leading-relaxed text-faint">
                <ShieldCheck size={12} className="mt-0.5 shrink-0" />
                You’ll see a clear notice before leaving Stack by AI. We only use approved
                affiliate URLs when a provider officially offers one.
              </p>
            </div>

            <div className="card p-5">
              <p className="text-[11px] font-semibold tracking-[0.12em] text-faint uppercase">Tags</p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {tool.tags.map((t) => (
                  <Link key={t} to={`/search?q=${encodeURIComponent(t)}`} className="tag hover:border-line-strong hover:text-ink">
                    {t}
                  </Link>
                ))}
              </div>
            </div>

            <div className="card p-5">
              <p className="text-[11px] font-semibold tracking-[0.12em] text-faint uppercase">
                Data note
              </p>
              <p className="mt-2 text-[11.5px] leading-relaxed text-muted">
                Pricing and features change often — confirm on the official site. Ratings shown are
                illustrative seed data in this demo build.
              </p>
              <Link
                to="/contact"
                className="mt-3 inline-flex items-center gap-1 text-xs text-accent-soft hover:underline"
              >
                Report incorrect information
              </Link>
            </div>
          </aside>
        </div>
      )}

      <div className="mt-10 flex items-center justify-between border-t border-line pt-6">
        <Link to="/explore" className="btn btn-ghost btn-sm">
          <ArrowLeft size={14} /> Back to Explore
        </Link>
        <p className="hidden items-center gap-1.5 text-[11px] text-faint sm:flex">
          <Info size={12} /> Sponsored and affiliate placements are always disclosed.
        </p>
      </div>
    </div>
  )
}
