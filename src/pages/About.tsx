import { Link } from 'react-router-dom'
import { ArrowRight, Compass, Eye, Layers, ShieldCheck, Sparkles } from 'lucide-react'
import { useData } from '@/contexts/DataContext'
import { useSeo } from '@/hooks/useSeo'
import { Button } from '@/components/ui/Button'

const VALUES = [
  {
    icon: Eye,
    title: 'Disclosure, not deception',
    text: 'Sponsored and affiliate placements are labeled. We don’t sell rankings without saying so.',
  },
  {
    icon: Layers,
    title: 'Recommendations from the database',
    text: 'The assistant only recommends tools in the Stack directory — it doesn’t invent products or features.',
  },
  {
    icon: ShieldCheck,
    title: 'Honest pricing signals',
    text: 'We show whether a tool is free, freemium or paid, and point you to the official site to confirm.',
  },
]

export function About() {
  const { tools, categories } = useData()
  useSeo({
    title: 'About',
    description: 'Why Stack by AI exists and how we keep recommendations honest.',
    path: '/about',
  })

  return (
    <div>
      <section className="relative overflow-hidden">
        <div className="hero-atmos opacity-70" aria-hidden="true" />
        <div className="wrap relative py-14 sm:py-20">
          <div className="max-w-3xl">
            <p className="eyebrow">About</p>
            <h1 className="mt-3 text-4xl font-semibold tracking-[-0.02em] text-ink sm:text-5xl">
              Every AI. One Stack.
            </h1>
            <p className="mt-5 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
              Stack by AI is an AI discovery layer: a directory, a search engine, a comparison tool
              and a recommendation assistant in one place. The goal is simple — help you find the
              right AI in seconds, with enough context to choose confidently.
            </p>
            <div className="mt-7 flex flex-wrap gap-2.5">
              <Button to="/explore">
                Explore the directory <ArrowRight size={15} />
              </Button>
              <Button to="/assistant" variant="secondary">
                <Sparkles size={15} /> Ask Stack Assistant
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap">
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { value: tools.length, label: 'AI tools in the demo directory' },
            { value: categories.length, label: 'Focused categories' },
            { value: 3, label: 'Ranked picks per assistant answer' },
          ].map((s) => (
            <div key={s.label} className="card p-5">
              <p className="text-3xl font-semibold tracking-tight text-ink">{s.value}</p>
              <p className="mt-1 text-[12px] text-muted">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="wrap mt-16">
        <h2 className="text-2xl font-semibold tracking-tight text-ink">How we approach curation</h2>
        <div className="mt-5 grid gap-3 md:grid-cols-3">
          {VALUES.map((v) => (
            <div key={v.title} className="card p-5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-ink/[0.03] text-accent-soft">
                <v.icon size={16} />
              </span>
              <h3 className="mt-3.5 text-sm font-semibold text-ink">{v.title}</h3>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">{v.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="wrap mt-16">
        <div className="card p-6 sm:p-8">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-ink">
            <Compass size={18} className="text-accent-soft" /> This build is a production-quality frontend demo
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted">
            Data lives in your browser: the catalog, favorites, comparisons and demo accounts are
            stored locally, and payments are simulated. The architecture keeps services behind clean
            abstractions so a real backend, authentication, database, payment provider and analytics
            pipeline can be connected without rebuilding the interface.
          </p>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted">
            Ratings and review counts shown in the directory are illustrative seed data for this
            demo and are labeled as such. Tool names, links and pricing indications refer to real
            products, but plans change — always confirm on the official site.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link to="/terms" className="btn btn-ghost btn-sm">Terms</Link>
            <Link to="/privacy" className="btn btn-ghost btn-sm">Privacy</Link>
            <Link to="/affiliate-disclosure" className="btn btn-ghost btn-sm">Affiliate disclosure</Link>
            <Link to="/contact" className="btn btn-secondary btn-sm">Contact</Link>
          </div>
        </div>
      </section>
    </div>
  )
}
