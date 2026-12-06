import { Link } from 'react-router-dom'
import { BrandLogo } from './BrandLogo'

const COLUMNS = [
  {
    title: 'Discover',
    links: [
      { to: '/explore', label: 'Explore all AI' },
      { to: '/categories', label: 'Categories' },
      { to: '/trending', label: 'Trending' },
      { to: '/collections', label: 'Collections' },
    ],
  },
  {
    title: 'Product',
    links: [
      { to: '/assistant', label: 'Stack Assistant' },
      { to: '/find-my-ai', label: 'Find My AI' },
      { to: '/compare', label: 'Stack Compare' },
      { to: '/pricing', label: 'Pricing' },
    ],
  },
  {
    title: 'Company',
    links: [
      { to: '/about', label: 'About' },
      { to: '/contact', label: 'Contact' },
      { to: '/my-stack', label: 'My Stack' },
      { to: '/account', label: 'Account' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { to: '/privacy', label: 'Privacy Policy' },
      { to: '/terms', label: 'Terms of Service' },
      { to: '/affiliate-disclosure', label: 'Affiliate Disclosure' },
    ],
  },
]

export function Footer() {
  return (
    <footer className="mt-20 border-t border-line bg-surface/55 backdrop-blur-2xl">
      <div className="wrap py-14">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_2.6fr]">
          <div>
            <BrandLogo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
              Every AI. One Stack. Discover, compare and find the right AI tools for whatever
              you’re trying to accomplish.
            </p>
            <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-[11px] text-faint">
              <span className="h-1.5 w-1.5 rounded-full bg-success" /> {new Date().getFullYear()} ·
              Independent AI directory
            </p>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {COLUMNS.map((col) => (
              <div key={col.title}>
                <h3 className="text-[11px] font-semibold tracking-[0.14em] text-faint uppercase">
                  {col.title}
                </h3>
                <ul className="mt-3 space-y-2">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <Link
                        to={l.to}
                        className="text-[13px] text-muted transition-colors hover:text-ink"
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 space-y-3 border-t border-line pt-6 text-[11px] leading-relaxed text-faint">
          <p>
            <strong className="font-medium text-muted">Disclosures:</strong> Sponsored placements
            and affiliate links are labeled where they appear. Sponsored placement never changes our
            editorial ordering; this preview build uses demo sponsored slots. Some outbound links may
            be affiliate links — if you sign up through them we may earn a commission at no extra
            cost to you.
          </p>
          <p>
            <strong className="font-medium text-muted">Demo build:</strong> Ratings, review counts
            and analytics are seed data for demonstration, and checkout is simulated. Pricing shown
            is indicative — always confirm on the official site. Stack Premium unlocks Stack by AI
            features only; it does not include paid subscriptions to third-party AI services.
          </p>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <p>© {new Date().getFullYear()} Stack by AI. All rights reserved.</p>
            <p>Built as a production-ready frontend demo.</p>
          </div>
        </div>
      </div>
    </footer>
  )
}
