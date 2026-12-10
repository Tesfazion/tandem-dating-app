// Editorial prompt card used on the landing page (overlapping photos etc).
export default function PromptCard({ question, answer, className }) {
  return (
    <div className={`rounded-[20px] border border-line-200 bg-white p-5 card-shadow dark:border-night-700 dark:bg-night-900 ${className || ""}`}>
      <p className="font-display text-lg text-plum-700 dark:text-persimmon-500">{question}</p>
      <p className="mt-2 text-[15px] leading-relaxed text-ink-900 dark:text-night-text">{answer}</p>
      <div className="mt-3 flex items-center gap-1.5">
        <span className="h-1.5 w-1.5 rounded-full bg-persimmon-500" aria-hidden="true" />
        <span className="text-xs text-ink-500 dark:text-night-muted">47 people liked this answer</span>
      </div>
    </div>
  );
}
