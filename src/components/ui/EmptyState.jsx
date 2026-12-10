import { LogoMark } from './Logo'

// Friendly empty state used across Likes / Matches / Notifications.
export default function EmptyState({ title, body, action }) {
  return (
    <div className="flex flex-col items-center px-8 py-16 text-center">
      <span className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-oxblood-100 dark:bg-night-800">
        <LogoMark className="h-7" />
      </span>
      <h2 className="font-display text-xl text-oxblood-700 dark:text-night-text">{title}</h2>
      <p className="mt-2 max-w-xs text-sm text-ink-500 dark:text-night-muted">{body}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

