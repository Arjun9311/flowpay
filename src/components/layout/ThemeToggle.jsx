import React from 'react'
import { Sun, Moon, Laptop } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'

export default function ThemeToggle({ showLabel = false, className = '' }) {
  const { theme, resolvedTheme, setTheme, toggleTheme } = useTheme()

  return (
    <div className={`flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-default)] ${className}`}>
      <button
        type="button"
        onClick={() => setTheme('light')}
        title="Light theme"
        aria-label="Light theme"
        className={`p-1.5 rounded-lg transition-all ${
          theme === 'light'
            ? 'bg-[var(--bg-surface)] text-[var(--color-primary)] shadow-sm font-semibold'
            : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
        }`}
      >
        <Sun className="w-4 h-4" />
      </button>

      <button
        type="button"
        onClick={() => setTheme('dark')}
        title="Dark theme"
        aria-label="Dark theme"
        className={`p-1.5 rounded-lg transition-all ${
          theme === 'dark'
            ? 'bg-[var(--bg-surface)] text-[var(--color-primary)] shadow-sm font-semibold'
            : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
        }`}
      >
        <Moon className="w-4 h-4" />
      </button>

      <button
        type="button"
        onClick={() => setTheme('system')}
        title="System theme"
        aria-label="System theme"
        className={`p-1.5 rounded-lg transition-all ${
          theme === 'system'
            ? 'bg-[var(--bg-surface)] text-[var(--color-primary)] shadow-sm font-semibold'
            : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
        }`}
      >
        <Laptop className="w-4 h-4" />
      </button>

      {showLabel && (
        <span className="text-xs text-[var(--text-secondary)] capitalize px-1 font-medium">
          {theme}
        </span>
      )}
    </div>
  )
}
