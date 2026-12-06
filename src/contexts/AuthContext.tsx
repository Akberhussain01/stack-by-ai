import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { SessionUser } from '@/types'
import * as authService from '@/services/authService'

interface AuthApi {
  user: SessionUser | null
  isAuthenticated: boolean
  isPremium: boolean
  isAdmin: boolean
  login: (email: string, password: string) => Promise<SessionUser>
  signup: (name: string, email: string, password: string) => Promise<SessionUser>
  logout: () => void
  refresh: () => void
  updateName: (name: string) => void
}

const AuthContext = createContext<AuthApi | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(() => authService.currentUser())

  const refresh = useCallback(() => {
    setUser(authService.currentUser())
  }, [])

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'sba.session' || e.key === 'sba.users') refresh()
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [refresh])

  const login = useCallback(async (email: string, password: string) => {
    const next = await authService.login(email, password)
    setUser(next)
    return next
  }, [])

  const signup = useCallback(async (name: string, email: string, password: string) => {
    const next = await authService.signup(name, email, password)
    setUser(next)
    return next
  }, [])

  const logout = useCallback(() => {
    authService.logout()
    setUser(null)
  }, [])

  const updateName = useCallback(
    (name: string) => {
      if (!user) return
      const next = authService.updateProfile(user.id, { name })
      if (next) setUser(next)
    },
    [user],
  )

  const value = useMemo<AuthApi>(
    () => ({
      user,
      isAuthenticated: !!user,
      isPremium: !!user && (user.plan === 'premium' || user.role === 'admin'),
      isAdmin: user?.role === 'admin',
      login,
      signup,
      logout,
      refresh,
      updateName,
    }),
    [user, login, signup, logout, refresh, updateName],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthApi {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
