import { useNavigate } from "react-router-dom";
import AppShell from "../components/layout/AppShell";
import EmptyState from "../components/ui/EmptyState";
import Avatar from "../components/ui/Avatar";
import VerifiedBadge from "../components/ui/VerifiedBadge";
import Button from "../components/ui/Button";
import LiveLoadState from "../components/ui/LiveLoadState";
import { useProfiles } from "../context/ProfilesContext";

// Matches list: new matches row + conversations with last message & unread dot.
export default function Matches() {
  const nav = useNavigate();
  const { matchedIds, conversations, profiles: allProfiles, liveMode, liveLoading, liveError, retryLiveLoad } = useProfiles();
  const byId = Object.fromEntries(allProfiles.map((p) => [p.id, p]));
  const myMatches = matchedIds.map((id) => byId[id]).filter(Boolean);
  const convos = conversations.filter((c) => byId[c.profileId] || byId[c.id] || c.profile);
  const newMatches = myMatches.filter(
    (p) => !convos.some((c) => c.profileId === p.id || c.id === p.id),
  );

  return (
    <AppShell>
      <div className="mx-auto max-w-[480px] px-4 pt-5">
        <h1 className="font-display text-2xl text-oxblood-700 dark:text-night-text">
          Matches
        </h1>

        {liveMode && (liveLoading || liveError) ? <LiveLoadState loading={liveLoading} error={liveError} onRetry={retryLiveLoad} label="Loading matches…" /> : myMatches.length === 0 && convos.length === 0 ? (
          <EmptyState
            title="No matches yet."
            body={liveMode ? "When you and another member both like each other, your match and conversation will appear here." : "This prototype uses a fixed sample deck. Explore the demo profiles to preview matching and chat."}
            action={
              <Button onClick={() => nav("/app/discover")}>
                Back to Discover
              </Button>
            }
          />
        ) : (
          <>
            {/* New matches row */}
            {newMatches.length > 0 && (
              <section className="mt-4">
                <h2 className="text-xs uppercase tracking-[0.12em] text-ink-500 dark:text-night-muted">
                  New matches
                </h2>
                <div className="mt-3 flex gap-4 overflow-x-auto pb-2">
                  {newMatches.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => nav(`/app/chat/${p.id}`)}
                      className="flex w-16 flex-col items-center gap-1.5"
                    >
                      <Avatar src={p.photos[0]} alt={p.name} size={64} ring />
                      <span className="truncate text-xs text-ink-900 dark:text-night-text">
                        {p.name.split(" ")[0]}
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Conversations */}
            {convos.length > 0 && (
              <section className="mt-5">
                <h2 className="text-xs uppercase tracking-[0.12em] text-ink-500 dark:text-night-muted">
                  Messages
                </h2>
                <ul className="mt-2 divide-y divide-line-200 dark:divide-night-700">
                  {convos.map((c) => {
                    const p = c.profile || byId[c.profileId] || byId[c.id] || allProfiles.find((x) => x.id === (c.profileId || c.id));
                    if (!p) return null;
                    const last = c.messages?.[c.messages.length - 1];
                    return (
                      <li key={c.id}>
                        <button
                          onClick={() => nav(`/app/chat/${p.id}`)}
                          className="flex w-full items-center gap-3 py-3.5 text-start"
                        >
                          <Avatar
                            src={p.photos[0]}
                            alt={p.name}
                            size={52}
                            ring={c.unread}
                          />
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center gap-1">
                              <span className="truncate font-semibold text-ink-900 dark:text-night-text">
                                {p.name}
                              </span>
                              {p.verified && <VerifiedBadge size={14} />}
                              <span className="ms-auto shrink-0 text-xs text-ink-500">
                                {p.lastActive}
                              </span>
                            </span>
                            <span
                              className={`block truncate text-sm ${c.unread ? "font-medium text-ink-900 dark:text-night-text" : "text-ink-500 dark:text-night-muted"}`}
                            >
                              {last
                                ? `${last.from === "me" ? "You: " : ""}${last.text}`
                                : "Say hello — you matched!"}
                            </span>
                          </span>
                          {c.unread && (
                            <span
                              aria-label="Unread"
                              className="h-2.5 w-2.5 shrink-0 rounded-full bg-saffron-500"
                            />
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}

