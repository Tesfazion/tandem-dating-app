import { cn } from '../../utils/cn'

// Shimmering placeholder for image/card loading.
export default function Skeleton({ className }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'animate-pulse rounded-[20px] bg-oxblood-100 dark:bg-night-800',
        className,
      )}
    />
  )
}

