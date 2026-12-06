import { Moon, Sun } from 'lucide-react'
import { useTheme } from '@/contexts/ThemeContext'
import { cn } from '@/utils/cn'

export function ThemeToggle({
  withLabel = false,
  className,
}: {
  withLabel?: boolean
  className?: string
}) {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === 'dark'
  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode'

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className={cn('theme-toggle', withLabel && 'theme-toggle--label', className)}
    >
      <span className="relative flex h-[18px] w-[18px] items-center justify-center" aria-hidden="true">
        <Sun
          size={16}
          className={cn(
            'absolute transition-all duration-300 ease-out',
            isDark ? 'rotate-90 scale-0 opacity-0' : 'rotate-0 scale-100 opacity-100',
          )}
        />
        <Moon
          size={16}
          className={cn(
            'absolute transition-all duration-300 ease-out',
            isDark ? 'rotate-0 scale-100 opacity-100' : '-rotate-90 scale-0 opacity-0',
          )}
        />
      </span>
      {withLabel && <span>{isDark ? 'Dark mode' : 'Light mode'}</span>}
    </button>
  )
}
