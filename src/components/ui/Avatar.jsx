import { cn } from '../../utils/cn'

// Circular photo avatar with optional persimmon ring for unread state.
export default function Avatar({ src, alt = '', size = 48, ring = false, className }) {
  return (
    <span
      className={cn(
        'inline-block shrink-0 overflow-hidden rounded-full',
        ring && 'ring-2 ring-persimmon-500 ring-offset-2 ring-offset-cream-50 dark:ring-offset-night-950',
        className,
      )}
      style={{ width: size, height: size }}
    >
      <img src={src} alt={alt} loading="lazy" className="h-full w-full object-cover" />
    </span>
  )
}
