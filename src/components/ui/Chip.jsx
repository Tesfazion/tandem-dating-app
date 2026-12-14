import { cn } from '../../utils/cn'

// Pill chip. selected uses plum (a main brand color), never persimmon — restraint rule.
export default function Chip({ children, selected, onClick, className, ...props }) {
  const Tag = onClick ? 'button' : 'span'
  return (
    <Tag
      onClick={onClick}
      aria-pressed={onClick ? !!selected : undefined}
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors',
        onClick && 'min-h-11',
        selected
          ? 'bg-oxblood-700 text-white'
          : 'bg-oxblood-100 text-oxblood-700 dark:bg-night-800 dark:text-night-text',
        onClick && 'hover:bg-oxblood-700 hover:text-white dark:hover:bg-night-700',
        className,
      )}
      {...props}
    >
      {children}
    </Tag>
  )
}

