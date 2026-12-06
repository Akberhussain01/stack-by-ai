import type { AppSettings } from '@/types'
import { read, write } from './storage'

const KEY = 'sba.settings'

export const DEFAULT_SETTINGS: AppSettings = {
  assistantDailyLimit: 5,
  freeFavoritesLimit: 10,
  freeCompareLimit: 2,
  premiumPrice: 1,
  billingPeriod: 'month',
  redirectEnabled: true,
  redirectCountdown: 3,
}

export function getSettings(): AppSettings {
  return { ...DEFAULT_SETTINGS, ...read<Partial<AppSettings>>(KEY, {}) }
}

export function saveSettings(settings: AppSettings): void {
  write(KEY, settings)
}
