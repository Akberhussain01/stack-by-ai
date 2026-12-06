import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { BrandLogo } from './BrandLogo'
import { ThemeToggle } from '@/components/ui/ThemeToggle'

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string
  subtitle: string
  children: ReactNode
  footer: ReactNode
}) {
  return (
    <div className="relative flex min-h-[calc(100vh-64px)] items-start justify-center overflow-hidden px-4 py-12 sm:items-center">
      <div className="hero-atmos opacity-70" aria-hidden="true" />
      <div className="absolute right-4 top-4 z-10 sm:right-6">
        <ThemeToggle />
      </div>
      <div className="relative w-full max-w-md">
        <div className="flex justify-center">
          <BrandLogo />
        </div>
        <div className="card mt-7 p-6 sm:p-7">
          <h1 className="text-2xl font-semibold tracking-tight text-ink">{title}</h1>
          <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{subtitle}</p>
          <div className="mt-5">{children}</div>
        </div>
        <div className="mt-5 text-center text-[12px] text-muted">{footer}</div>
        <p className="mt-6 text-center text-[10.5px] leading-relaxed text-faint">
          Demo build — accounts and sessions are stored locally in this browser. See our{' '}
          <Link to="/privacy" className="link">privacy policy</Link>.
        </p>
      </div>
    </div>
  )
}
