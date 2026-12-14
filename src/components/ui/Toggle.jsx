import { cn } from '../../utils/cn'

// Accessible switch toggle.
export default function Toggle({ checked, onChange, label, description, ariaLabel }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel || label}
      onClick={() => onChange(!checked)}
      className="flex min-h-11 w-full items-center justify-between gap-4 py-1 text-start"
    >
      <span>
        <span className="block text-sm font-medium text-ink-900 dark:text-night-text">{label}</span>
        {description && <span className="block text-xs text-ink-500 dark:text-night-muted">{description}</span>}
      </span>
      <span
        className={cn(
          'relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors',
          checked ? 'bg-saffron-500' : 'bg-line-200 dark:bg-night-700'
        )}
      >
        <span className={cn('inline-block h-5 w-5 rounded-full bg-white shadow transition-transform',         checked ? 'translate-x-6 rtl:-translate-x-6' : 'translate-x-1 rtl:-translate-x-1')} />
      </span>
    </button>
  )
}

