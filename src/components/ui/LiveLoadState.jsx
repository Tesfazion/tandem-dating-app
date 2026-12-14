import Button from "./Button";

export default function LiveLoadState({ loading, error, onRetry, label }) {
  if (loading) {
    return <div className="grid min-h-40 place-items-center text-sm text-ink-500 dark:text-night-muted" role="status">{label}</div>;
  }
  if (!error) return null;

  return (
    <div className="mx-auto grid min-h-48 max-w-sm place-content-center justify-items-center gap-3 text-center" role="alert">
      <p className="text-sm leading-6 text-ink-700 dark:text-night-text">
        {typeof navigator !== "undefined" && !navigator.onLine
          ? "You appear to be offline. Reconnect, then try again."
          : "We couldn’t load this account data. Check your connection and try again."}
      </p>
      <Button variant="secondary" onClick={onRetry}>Try again</Button>
    </div>
  );
}
