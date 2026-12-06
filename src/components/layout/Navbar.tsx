import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import {
  ChevronDown,
  Crown,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Settings,
  User as UserIcon,
  X,
} from 'lucide-react'
import { BrandLogo } from './BrandLogo'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { CommandPalette } from '@/components/search/CommandPalette'
import { useAuth } from '@/contexts/AuthContext'
import { useUserData } from '@/contexts/UserDataContext'
import { useToast } from '@/contexts/ToastContext'
import { cn } from '@/utils/cn'

const LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/explore', label: 'Explore' },
  { to: '/categories', label: 'Categories' },
  { to: '/compare', label: 'Compare' },
  { to: '/assistant', label: 'Assistant' },
  { to: '/trending', label: 'Trending' },
]

export function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth()
  const { favorites } = useUserData()
  const { toast } = useToast()
  const location = useLocation()
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const accountRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setAccountOpen(false)
    setMobileOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen(true)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) setAccountOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [])

  useEffect(() => {
    if (!mobileOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      document.removeEventListener('keydown', onKey)
    }
  }, [mobileOpen])

  const handleLogout = () => {
    logout()
    setAccountOpen(false)
    toast({ title: 'Signed out', description: 'Your saved stack stays on this device.' })
  }

  return (
    <>
      <header
        className={cn(
          'sticky top-0 z-[60] transition-colors duration-300',
          scrolled || mobileOpen ? 'glass' : 'border-b border-transparent bg-transparent',
        )}
      >
        <div className="wrap flex h-16 items-center gap-3">
          <BrandLogo />

          <nav className="ml-3 hidden items-center gap-0.5 lg:flex" aria-label="Primary">
            {LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  cn(
                    'rounded-lg px-3 py-2 text-[13px] font-medium transition-colors',
                    isActive ? 'bg-ink/[0.06] text-ink' : 'text-muted hover:text-ink',
                  )
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="hidden h-9 items-center gap-2 rounded-xl border border-line bg-ink/[0.03] px-3 text-xs text-muted transition-colors hover:border-line-strong hover:text-ink sm:flex"
              aria-label="Open search"
            >
              <Search size={14} />
              <span className="hidden md:inline">Search</span>
              <span className="kbd ml-1 hidden md:inline-flex">⌘K</span>
            </button>

            <ThemeToggle />

            <Link
              to="/my-stack"
              className="relative flex h-9 w-9 items-center justify-center rounded-xl text-muted transition-colors hover:bg-ink/[0.06] hover:text-ink"
              aria-label={`My Stack${favorites.length ? ` (${favorites.length} saved)` : ''}`}
            >
              <Heart size={17} />
              {favorites.length > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[9px] font-bold text-white">
                  {favorites.length}
                </span>
              )}
            </Link>

            <Link
              to="/premium"
              className="btn btn-premium btn-sm hidden md:inline-flex"
              aria-label="Stack Premium"
            >
              <Crown size={13} /> Premium
            </Link>

            <div className="relative" ref={accountRef}>
              <button
                type="button"
                onClick={() => setAccountOpen((v) => !v)}
                aria-expanded={accountOpen}
                aria-haspopup="menu"
                className="flex h-9 items-center gap-1.5 rounded-xl border border-line bg-ink/[0.03] pl-1 pr-2 text-muted transition-colors hover:border-line-strong hover:text-ink"
                aria-label="Account menu"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#3d7eff] to-[#8b5cf6] text-[11px] font-semibold text-white">
                  {user ? user.name.charAt(0).toUpperCase() : <UserIcon size={13} />}
                </span>
                <ChevronDown size={13} className={cn('transition-transform', accountOpen && 'rotate-180')} />
              </button>

              {accountOpen && (
                <div
                  role="menu"
                  className="pop-in absolute right-0 top-[calc(100%+8px)] w-60 overflow-hidden rounded-xl border border-line-strong bg-panel/85 shadow-2xl backdrop-blur-2xl"
                >
                  {isAuthenticated && user ? (
                    <>
                      <div className="border-b border-line px-4 py-3">
                        <p className="truncate text-sm font-medium text-ink">{user.name}</p>
                        <p className="truncate text-[11px] text-muted">{user.email}</p>
                        <span
                          className={cn(
                            'mt-2 inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold',
                            user.plan === 'premium' || isAdmin
                              ? 'bg-violet/15 text-violet'
                              : 'bg-ink/[0.06] text-muted',
                          )}
                        >
                          {isAdmin ? 'Admin' : user.plan === 'premium' ? 'Premium plan' : 'Free plan'}
                        </span>
                      </div>
                      <div className="p-1.5">
                        <Link to="/my-stack" role="menuitem" className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-muted hover:bg-ink/[0.05] hover:text-ink">
                          <Heart size={14} /> My Stack
                        </Link>
                        <Link to="/account" role="menuitem" className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-muted hover:bg-ink/[0.05] hover:text-ink">
                          <Settings size={14} /> Account settings
                        </Link>
                        {isAdmin && (
                          <Link to="/admin" role="menuitem" className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-muted hover:bg-ink/[0.05] hover:text-ink">
                            <LayoutDashboard size={14} /> Admin dashboard
                          </Link>
                        )}
                        <button
                          type="button"
                          role="menuitem"
                          onClick={handleLogout}
                          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-muted hover:bg-ink/[0.05] hover:text-ink"
                        >
                          <LogOut size={14} /> Sign out
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="p-1.5">
                      <Link to="/login" role="menuitem" className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-ink hover:bg-ink/[0.05]">
                        <UserIcon size={14} /> Sign in
                      </Link>
                      <Link to="/signup" role="menuitem" className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-muted hover:bg-ink/[0.05] hover:text-ink">
                        Create account
                      </Link>
                      <Link to="/premium" role="menuitem" className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-violet hover:bg-ink/[0.05]">
                        <Crown size={14} /> Stack Premium
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-muted transition-colors hover:bg-ink/[0.06] hover:text-ink lg:hidden"
              aria-label="Open menu"
              aria-expanded={mobileOpen}
            >
              <Menu size={19} />
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <div className="scrim absolute inset-0 backdrop-blur-sm" onClick={() => setMobileOpen(false)} aria-hidden="true" />
          <div className="pop-in absolute inset-x-0 top-0 rounded-b-2xl border-b border-line-strong bg-panel/90 p-4 shadow-2xl backdrop-blur-2xl">
            <div className="mb-4 flex items-center justify-between gap-3">
              <BrandLogo />
              <div className="flex items-center gap-1.5">
                <ThemeToggle />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg p-2 text-muted hover:bg-ink/5 hover:text-ink"
                  aria-label="Close menu"
                >
                  <X size={19} />
                </button>
              </div>
            </div>
            <nav className="grid gap-1" aria-label="Mobile">
              {LINKS.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.end}
                  className={({ isActive }) =>
                    cn(
                      'rounded-xl px-3.5 py-3 text-[15px] font-medium',
                      isActive ? 'bg-ink/[0.06] text-ink' : 'text-muted',
                    )
                  }
                >
                  {l.label}
                </NavLink>
              ))}
            </nav>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false)
                  setPaletteOpen(true)
                }}
                className="btn btn-secondary"
              >
                <Search size={15} /> Search
              </button>
              <Link to="/premium" className="btn btn-premium">
                <Crown size={15} /> Premium
              </Link>
              {isAuthenticated ? (
                <>
                  <Link to="/my-stack" className="btn btn-secondary">
                    <Heart size={15} /> My Stack
                  </Link>
                  <Link to="/account" className="btn btn-secondary">
                    <UserIcon size={15} /> Account
                  </Link>
                  {isAdmin && (
                    <Link to="/admin" className="btn btn-secondary col-span-2">
                      <LayoutDashboard size={15} /> Admin dashboard
                    </Link>
                  )}
                  <button type="button" onClick={handleLogout} className="btn btn-ghost col-span-2">
                    <LogOut size={15} /> Sign out
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="btn btn-secondary">
                    Sign in
                  </Link>
                  <Link to="/signup" className="btn btn-secondary">
                    Create account
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </>
  )
}
