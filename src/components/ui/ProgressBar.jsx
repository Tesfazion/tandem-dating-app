import { cn } from '../../utils/cn'

// Progress bar with accessible value.
export default function ProgressBar({ value, max = 100, label, className }) {
  const pct = Math.min(100, Math.round((value / max) * 100))
  return (
    <div className={cn('w-full', className)}>
      {label && (
        <div className="mb-1 flex justify-between text-xs text-ink-500 dark:text-night-muted">
          <span>{label}</span>
          <span>{pct}%</span>
        </div>
      )}
      <div
        role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}
        className="h-2 w-full overflow-hidden rounded-full bg-oxblood-100 dark:bg-night-800"
      >
        <div className="h-full rounded-full bg-saffron-500 transition-all duration-500" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

