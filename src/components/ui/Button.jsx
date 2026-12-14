import { cn } from '../../utils/cn'

// Brand pill button. Press scales to 0.96 for a haptic-style feel.
const variants = {
  primary: 'bg-saffron-500 text-ink-900 hover:bg-saffron-700 hover:text-white',
  secondary: 'border border-oxblood-700 text-oxblood-700 hover:bg-oxblood-700 hover:text-white',
  ghost: 'text-oxblood-700 hover:bg-oxblood-100 dark:text-night-text dark:hover:bg-night-800',
  neutral: 'bg-white border border-line-200 text-ink-900 hover:bg-cream-50',
  danger: 'bg-error text-white hover:opacity-90',
}

const sizes = { sm: 'h-11 px-4 text-sm', md: 'h-11 px-6 text-sm', lg: 'h-13 px-8 text-base' }

export default function Button({ children, variant = 'primary', size = 'md', className, ...props }) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-200',
        'active:scale-[0.96] disabled:opacity-50 disabled:pointer-events-none motion-reduce:transform-none motion-reduce:transition-none',
        variants[variant], sizes[size], className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}

