import type { AppUser, SessionUser } from '@/types'
import { read, write } from './storage'
import { track } from './analyticsService'

const USERS_KEY = 'sba.users'
const SESSION_KEY = 'sba.session'

/**
 * Demo-only credential hashing. This is a local mock auth layer for the preview
 * build — production authentication must run on a server with a proper password
 * hash (e.g. Argon2/bcrypt) and secure session handling.
 */
function hashPassword(password: string, salt: string): string {
  const input = `${salt}:${password}`
  let h1 = 0x811c9dc5
  let h2 = 0x01000193
  for (let i = 0; i < input.length; i++) {
    h1 ^= input.charCodeAt(i)
    h1 = Math.imul(h1, 0x01000193)
    h2 ^= input.charCodeAt(input.length - 1 - i)
    h2 = Math.imul(h2, 0x85ebca6b)
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`
}

function makeSalt(): string {
  return Math.random().toString(36).slice(2, 10)
}

function createUser(
  input: Pick<AppUser, 'name' | 'email' | 'role' | 'plan'>,
  password: string,
): AppUser {
  const salt = makeSalt()
  return {
    id: `u_${Math.random().toString(36).slice(2, 10)}`,
    name: input.name,
    email: input.email.toLowerCase(),
    role: input.role,
    plan: input.plan,
    status: 'active',
    createdAt: new Date().toISOString(),
    salt,
    passwordHash: hashPassword(password, salt),
  }
}

function ensureSeed(): AppUser[] {
  const existing = read<AppUser[]>(USERS_KEY, [])
  if (existing.length > 0) return existing
  const users: AppUser[] = [
    createUser(
      { name: 'Stack Admin', email: 'admin@stackbyai.com', role: 'admin', plan: 'premium' },
      'admin1234',
    ),
    createUser(
      { name: 'Demo User', email: 'demo@stackbyai.com', role: 'user', plan: 'free' },
      'demo1234',
    ),
    createUser(
      { name: 'Demo Premium', email: 'premium@stackbyai.com', role: 'user', plan: 'premium' },
      'premium1234',
    ),
  ]
  write(USERS_KEY, users)
  return users
}

function sanitize(user: AppUser): SessionUser {
  const { passwordHash: _p, salt: _s, ...rest } = user
  return rest
}

function allUsers(): AppUser[] {
  return ensureSeed()
}

function saveAll(users: AppUser[]): void {
  write(USERS_KEY, users)
}

export function currentUser(): SessionUser | null {
  ensureSeed()
  const session = read<{ userId: string } | null>(SESSION_KEY, null)
  if (!session?.userId) return null
  const user = allUsers().find((u) => u.id === session.userId)
  if (!user || user.status !== 'active') {
    write(SESSION_KEY, null)
    return null
  }
  return sanitize(user)
}

export async function login(email: string, password: string): Promise<SessionUser> {
  await new Promise((r) => setTimeout(r, 350))
  const users = allUsers()
  const user = users.find((u) => u.email === email.trim().toLowerCase())
  if (!user) throw new Error('No account found with that email address.')
  if (user.status !== 'active') {
    throw new Error('This account has been suspended. Contact support for help.')
  }
  if (hashPassword(password, user.salt) !== user.passwordHash) {
    throw new Error('Incorrect password. Please try again.')
  }
  write(SESSION_KEY, { userId: user.id })
  track('login')
  return sanitize(user)
}

export async function signup(name: string, email: string, password: string): Promise<SessionUser> {
  await new Promise((r) => setTimeout(r, 350))
  const cleanEmail = email.trim().toLowerCase()
  if (!name.trim()) throw new Error('Please enter your name.')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) throw new Error('Enter a valid email address.')
  if (password.length < 8) throw new Error('Password must be at least 8 characters.')
  const users = allUsers()
  if (users.some((u) => u.email === cleanEmail)) {
    throw new Error('An account with this email already exists.')
  }
  const user = createUser({ name: name.trim(), email: cleanEmail, role: 'user', plan: 'free' }, password)
  saveAll([...users, user])
  write(SESSION_KEY, { userId: user.id })
  track('signup')
  return sanitize(user)
}

export function logout(): void {
  write(SESSION_KEY, null)
}

export function setPlan(userId: string, plan: 'free' | 'premium'): SessionUser | null {
  const users = allUsers()
  const next = users.map((u) => (u.id === userId ? { ...u, plan } : u))
  saveAll(next)
  const updated = next.find((u) => u.id === userId)
  return updated ? sanitize(updated) : null
}

export function setRole(userId: string, role: 'user' | 'admin'): void {
  const users = allUsers().map((u) => (u.id === userId ? { ...u, role } : u))
  saveAll(users)
}

export function setStatus(userId: string, status: 'active' | 'suspended'): void {
  const users = allUsers().map((u) => (u.id === userId ? { ...u, status } : u))
  saveAll(users)
}

export function updateProfile(userId: string, patch: { name: string }): SessionUser | null {
  const users = allUsers().map((u) => (u.id === userId ? { ...u, name: patch.name.trim() } : u))
  saveAll(users)
  const updated = users.find((u) => u.id === userId)
  return updated ? sanitize(updated) : null
}

export function adminUpdateUser(
  userId: string,
  patch: Partial<Pick<AppUser, 'role' | 'plan' | 'status'>>,
): void {
  const users = allUsers().map((u) => (u.id === userId ? { ...u, ...patch } : u))
  saveAll(users)
}

export function listUsers(): SessionUser[] {
  return allUsers()
    .map(sanitize)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
}

export const DEMO_ACCOUNTS = [
  { label: 'Admin', email: 'admin@stackbyai.com', password: 'admin1234' },
  { label: 'Free user', email: 'demo@stackbyai.com', password: 'demo1234' },
  { label: 'Premium user', email: 'premium@stackbyai.com', password: 'premium1234' },
]
