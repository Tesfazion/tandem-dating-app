import AppShell from "../components/layout/AppShell";

export default function Plus() {
  return (
    <AppShell>
      <div className="mx-auto max-w-120 px-4 pb-8 pt-5">
        <h1 className="font-display text-2xl text-oxblood-700 dark:text-night-text">Tandem Plus</h1>
        <p className="mt-2 text-sm leading-6 text-ink-500 dark:text-night-muted">
          Paid plans are not available yet. No checkout or payment will be attempted.
        </p>
      </div>
    </AppShell>
  );
}
