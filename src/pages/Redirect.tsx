import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ExternalLink, ShieldCheck } from 'lucide-react'
import { useData } from '@/contexts/DataContext'
import { useAuth } from '@/contexts/AuthContext'
import { useSeo } from '@/hooks/useSeo'
import { recordVisit, resolveDestination } from '@/services/redirectService'
import { ToolLogo } from '@/components/ui/ToolLogo'
import { Button } from '@/components/ui/Button'
import { NotFound } from './NotFound'

export function Redirect() {
  const { slug = '' } = useParams()
  const { getTool, settings } = useData()
  const { isPremium } = useAuth()
  const tool = getTool(slug)
  const dest = tool ? resolveDestination(tool) : null
  const recorded = useRef(false)
  const redirected = useRef(false)
  const [seconds, setSeconds] = useState(settings.redirectCountdown)

  useSeo({
    title: tool ? `Leaving to ${tool.name}` : 'Redirect',
    description: 'You are leaving Stack by AI for an external AI tool website.',
    path: `/go/${slug}`,
  })

  useEffect(() => {
    if (!tool || !dest) return
    if (!recorded.current) {
      recorded.current = true
      recordVisit(tool, dest.isAffiliate)
    }
    if (!settings.redirectEnabled && !redirected.current) {
      redirected.current = true
      window.location.assign(dest.url)
    }
  }, [tool?.slug]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!settings.redirectEnabled || !dest || redirected.current) return
    if (seconds <= 0) {
      redirected.current = true
      window.location.assign(dest.url)
      return
    }
    const t = window.setTimeout(() => setSeconds((s) => s - 1), 1000)
    return () => window.clearTimeout(t)
  }, [seconds, settings.redirectEnabled, dest])

  if (!tool || !dest) return <NotFound />

  if (tool.premiumOnly && !isPremium) {
    return (
      <div className="wrap flex min-h-[60vh] items-center justify-center py-16">
        <div className="card max-w-md p-7 text-center">
          <p className="badge badge-premium mx-auto w-fit">Premium tool</p>
          <h1 className="mt-4 text-xl font-semibold text-ink">{tool.name} is premium-only</h1>
          <p className="mt-2 text-sm text-muted">
            Unlock Stack Premium to access this listing and its destination link.
          </p>
          <Button to="/pricing" variant="premium" className="mt-5">
            Unlock with Premium <ArrowRight size={14} />
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="relative flex min-h-[calc(100vh-64px)] items-center justify-center overflow-hidden px-4 py-14">
      <div className="hero-atmos opacity-60" aria-hidden="true" />
      <div className="relative w-full max-w-lg">
        <div className="card p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <ToolLogo name={tool.name} size="md" />
            <div>
              <p className="text-[10.5px] font-semibold tracking-[0.14em] text-faint uppercase">Opening AI tool</p>
              <h1 className="text-lg font-semibold text-ink">{tool.name}</h1>
            </div>
            <span className="ml-auto text-[11px] text-muted">{dest.domain}</span>
          </div>

          <div className="mt-5 rounded-xl border border-line bg-ink/[0.02] p-4 text-[12.5px] leading-relaxed text-muted">
            <p className="flex items-center gap-2 font-medium text-ink">
              <ShieldCheck size={14} className="text-accent-soft" /> You’re leaving Stack by AI
            </p>
            <p className="mt-1.5">
              This link opens {tool.name}’s official website in the same tab. We don’t control
              external sites or their terms.
            </p>
            {dest.isAffiliate && (
              <p className="mt-2 text-[11px] text-faint">
                This is an approved affiliate link. If you subscribe, Stack by AI may earn a
                commission at no extra cost to you.
              </p>
            )}
            {tool.sponsored && !dest.isAffiliate && (
              <p className="mt-2 text-[11px] text-faint">This listing is labeled Sponsored.</p>
            )}
          </div>

          <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
            <a
              href={dest.url}
              className="btn btn-primary flex-1"
              rel="noopener noreferrer"
              onClick={() => {
                redirected.current = true
              }}
            >
              Continue to website <ExternalLink size={15} />
            </a>
            <Button to={`/ai/${tool.slug}`} variant="secondary">
              <ArrowLeft size={14} /> Back to details
            </Button>
          </div>

          {settings.redirectEnabled && (
            <p className="mt-4 flex items-center gap-2 text-[11px] text-faint" aria-live="polite">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent" />
              Opening automatically in {Math.max(0, seconds)}s · you can also click continue above.
            </p>
          )}

          <p className="mt-3 text-[10.5px] leading-relaxed text-faint">
            No fake download or system buttons here. Only the provider’s real site is opened. Read
            our{' '}
            <Link to="/affiliate-disclosure" className="link">affiliate disclosure</Link>.
          </p>
        </div>
      </div>
    </div>
  )
}
