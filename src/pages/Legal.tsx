import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useSeo } from '@/hooks/useSeo'

function LegalShell({
  title,
  updated,
  description,
  children,
}: {
  title: string
  updated: string
  description: string
  children: ReactNode
}) {
  return (
    <div className="wrap max-w-3xl py-10 sm:py-14">
      <header>
        <p className="eyebrow">Legal</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{title}</h1>
        <p className="mt-2 text-[11px] text-faint">Last updated: {updated}</p>
        <p className="mt-3 text-sm leading-relaxed text-muted">{description}</p>
      </header>
      <div className="prose-lite mt-8 space-y-7 text-[13.5px] leading-relaxed text-muted">{children}</div>
      <div className="mt-10 flex flex-wrap gap-2 border-t border-line pt-5">
        <Link to="/privacy" className="btn btn-ghost btn-sm">Privacy</Link>
        <Link to="/terms" className="btn btn-ghost btn-sm">Terms</Link>
        <Link to="/affiliate-disclosure" className="btn btn-ghost btn-sm">Affiliate disclosure</Link>
        <Link to="/contact" className="btn btn-secondary btn-sm">Contact</Link>
      </div>
    </div>
  )
}

function H2({ children }: { children: ReactNode }) {
  return <h2 className="!mt-6 text-base font-semibold text-ink">{children}</h2>
}

export function Privacy() {
  useSeo({
    title: 'Privacy Policy',
    description: 'How Stack by AI handles data in this demo build.',
    path: '/privacy',
  })
  return (
    <LegalShell
      title="Privacy Policy"
      updated="December 2026"
      description="This demo build keeps your data in your browser. Here is exactly what that means."
    >
      <section>
        <H2>What this demo stores</H2>
        <p className="mt-2">
          This preview stores the following in your browser’s local storage, not on a server:
        </p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>Demo account records (name, email, a salted password hash — never plain text)</li>
          <li>Your session reference</li>
          <li>Saved tools, comparisons, recent views, search history and assistant history</li>
          <li>Catalog and settings used by the demo interface</li>
          <li>Local analytics events used by the admin dashboard in this preview</li>
        </ul>
        <p className="mt-2">
          Clearing your browser storage removes this data. It is not backed up or transmitted to us.
        </p>
      </section>
      <section>
        <H2>Payments</H2>
        <p className="mt-2">
          Checkout is simulated. No card details are requested, collected or stored. In production,
          payment would be processed by a provider such as Stripe, Razorpay or PayPal, and
          subscription status would be verified server-side.
        </p>
      </section>
      <section>
        <H2>Analytics</H2>
        <p className="mt-2">
          This demo records aggregate interaction events locally (tool views, searches, clicks,
          assistant requests) to power its admin analytics view. No third-party tracking scripts are
          loaded in this build.
        </p>
      </section>
      <section>
        <H2>Third-party links</H2>
        <p className="mt-2">
          Tool pages link to external websites. Their privacy practices are governed by their own
          policies. See our <Link to="/affiliate-disclosure" className="link">affiliate disclosure</Link>.
        </p>
      </section>
      <section>
        <H2>Your choices</H2>
        <p className="mt-2">
          You can remove saved data at any time from My Stack, or clear all demo data by clearing
          site storage in your browser. Questions can be sent through the{' '}
          <Link to="/contact" className="link">contact form</Link>.
        </p>
      </section>
    </LegalShell>
  )
}

export function Terms() {
  useSeo({
    title: 'Terms of Service',
    description: 'Terms for using the Stack by AI demo.',
    path: '/terms',
  })
  return (
    <LegalShell
      title="Terms of Service"
      updated="December 2026"
      description="The short, honest version: this is a demo preview, not a paid production service."
    >
      <section>
        <H2>Demo service</H2>
        <p className="mt-2">
          Stack by AI is provided as a frontend demonstration. Features, data and pricing shown may
          change. The checkout is simulated and does not create a real subscription or charge.
        </p>
      </section>
      <section>
        <H2>Tool information</H2>
        <p className="mt-2">
          Tool names, links and pricing indications refer to real third-party products. Details can
          change at any time and should be confirmed on the provider’s official website. Ratings and
          review counts shown here are illustrative seed data.
        </p>
      </section>
      <section>
        <H2>Premium</H2>
        <p className="mt-2">
          Stack Premium unlocks Stack by AI’s premium discovery features only. It does not include
          paid subscriptions to third-party AI services such as ChatGPT Plus, Claude Pro, Midjourney
          or Cursor Pro.
        </p>
      </section>
      <section>
        <H2>Acceptable use</H2>
        <p className="mt-2">
          Don’t attempt to disrupt the service, scrape it at abusive rates, or misuse accounts.
          Reviews must reflect genuine experience; automated or fake reviews are not permitted.
        </p>
      </section>
      <section>
        <H2>External links & liability</H2>
        <p className="mt-2">
          We are not responsible for third-party websites, their content, availability or terms. The
          demo is provided “as is”, without warranties, to the extent permitted by law.
        </p>
      </section>
      <section>
        <H2>Changes</H2>
        <p className="mt-2">
          These terms may be updated as the product evolves. Continued use of the demo constitutes
          acceptance of the latest version.
        </p>
      </section>
    </LegalShell>
  )
}

export function AffiliateDisclosure() {
  useSeo({
    title: 'Affiliate Disclosure',
    description: 'How Stack by AI uses affiliate links and labeled sponsored placements.',
    path: '/affiliate-disclosure',
  })
  return (
    <LegalShell
      title="Affiliate Disclosure"
      updated="December 2026"
      description="Trust is the product. Here is exactly how outbound clicks and placements work."
    >
      <section>
        <H2>Outbound link behavior</H2>
        <p className="mt-2">
          When you choose “Visit website”, Stack by AI shows a clear intermediate notice that you
          are leaving, then opens the destination. The destination is the provider’s official
          website unless an approved affiliate URL exists for that tool, in which case the affiliate
          URL is used.
        </p>
        <p className="mt-2">
          We never invent affiliate URLs, never hide redirects, and never use fake download or
          system buttons.
        </p>
      </section>
      <section>
        <H2>Current demo data</H2>
        <p className="mt-2">
          In this demo, no affiliate URLs are configured. All “Visit” links resolve to the official
          websites listed on each tool page. The redirect system supports approved affiliate links
          for future production use.
        </p>
      </section>
      <section>
        <H2>Sponsored listings</H2>
        <p className="mt-2">
          Tools with paid placement are marked “Sponsored”. Sponsored status is disclosed wherever
          the tool appears. It never silently changes relevance ordering.
        </p>
      </section>
      <section>
        <H2>Editorial independence</H2>
        <p className="mt-2">
          Recommendations from Stack Assistant and Find My AI are computed from the directory’s
          attributes — category fit, pricing signals, platform support and ratings — not from who
          pays. Paid placements are labeled.
        </p>
      </section>
      <section>
        <H2>Questions</H2>
        <p className="mt-2">
          If something looks undisclosed, tell us through the{' '}
          <Link to="/contact" className="link">contact form</Link> and we’ll correct it.
        </p>
      </section>
    </LegalShell>
  )
}
