import { cn } from '../../utils/cn'

// Labeled text input with inline error message.
export default function Input({ label, error, id, className, ...props }) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-')
  return (
    <div className="w-full">
      {label && <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium text-ink-900 dark:text-night-text">{label}</label>}
      <input
        id={inputId}
        className={cn(
          'h-12 w-full rounded-[14px] border bg-white px-4 text-base text-ink-900 placeholder:text-ink-500/70',
          'focus:outline-none focus:ring-2 focus:ring-persimmon-500',
          error ? 'border-error' : 'border-line-200 dark:bg-night-800 dark:border-night-700 dark:text-night-text dark:placeholder:text-night-muted',
          className
        )}
        {...props}
      />
      {error && <p role="alert" className="mt-1 text-xs text-error">{error}</p>}
    </div>
  )
}
