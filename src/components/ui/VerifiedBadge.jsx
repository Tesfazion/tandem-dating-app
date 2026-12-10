import { BadgeCheck } from 'lucide-react'

// Small plum verification check with accessible label.
export default function VerifiedBadge({ size = 16 }) {
  return (
    <span title="Verified profile" aria-label="Verified profile">
      <BadgeCheck size={size} strokeWidth={1.75} className="text-plum-700 dark:text-persimmon-500" />
    </span>
  )
}
