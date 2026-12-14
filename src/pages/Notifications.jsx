import { useState } from "react";
import { ShieldCheck, Heart, MessageCircle, Sparkles, Check } from "lucide-react";
import AppShell from "../components/layout/AppShell";
import Avatar from "../components/ui/Avatar";
import { useProfiles } from "../context/ProfilesContext";
import LiveLoadState from "../components/ui/LiveLoadState";
import profiles from "../data/profiles.json";

function timeLabel(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export default function Notifications() {
  const { likedIds, matchedIds, liveMode, notifications, markNotificationRead, liveLoading, liveError, retryLiveLoad } = useProfiles();
  const [error, setError] = useState("");
  const byId = Object.fromEntries(profiles.map((p) => [p.id, p]));

  const demoItems = [
    ...matchedIds.map((id) => ({ id: `match-${id}`, icon: Sparkles, text: `You matched with ${byId[id]?.name.split(" ")[0] || "someone"}. Say hello!`, time: "recently", profileId: id })),
    ...likedIds.slice(-4).reverse().map((id) => ({ id: `like-${id}`, icon: Heart, text: `${byId[id]?.name.split(" ")[0] || "Someone"} liked your profile.`, time: "recently", profileId: id })),
    { id: "tip-1", icon: ShieldCheck, text: "Safety tip: keep chats in Tandem until you've video-called.", time: "2d ago" },
    { id: "tip-2", icon: MessageCircle, text: "Profiles with 3 answered prompts get 2× more matches.", time: "3d ago" },
  ];

  const items = liveMode ? notifications.map((n) => ({
    ...n,
    icon: n.kind === "match" ? Sparkles : MessageCircle,
    text: n.kind === "match" ? `You matched with ${n.actorName}. Start a conversation when you're ready.` : `${n.actorName} sent you a message.`,
    time: timeLabel(n.created_at),
  })) : demoItems;

  const markRead = async (id) => {
    setError("");
    try { await markNotificationRead(id); }
    catch { setError("Could not update this notification. Check your connection and try again."); }
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-120 px-4 pt-5">
        <h1 className="font-display text-2xl text-oxblood-700 dark:text-night-text">Notifications</h1>
        {liveMode && <p className="mt-2 text-sm text-ink-500 dark:text-night-muted">In-app updates only. Email and push delivery are not configured.</p>}
        {error && <p role="alert" className="mt-3 text-sm text-red-700 dark:text-red-300">{error}</p>}
        {liveMode && (liveLoading || liveError) ? <LiveLoadState loading={liveLoading} error={liveError} onRetry={retryLiveLoad} label="Loading notifications…" /> : items.length ? (
          <ul className="mt-4 divide-y divide-line-200 dark:divide-night-700">
            {items.map((n) => (
              <li key={n.id} className={`flex items-start gap-3 py-4 ${liveMode && !n.read_at ? "bg-oxblood-50/60 dark:bg-night-800/50" : ""}`}>
                {n.profileId ? <Avatar src={byId[n.profileId]?.photos[0]} alt="" size={44} /> : <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-oxblood-100 dark:bg-night-800"><n.icon size={20} strokeWidth={1.75} className="text-oxblood-700 dark:text-saffron-500" /></span>}
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-ink-900 dark:text-night-text">{n.text}</p>
                  <p className="mt-0.5 text-xs text-ink-500 dark:text-night-muted">{n.time}</p>
                </div>
                {liveMode && !n.read_at && <button type="button" onClick={() => markRead(n.id)} aria-label="Mark notification as read" className="rounded-full p-2 text-oxblood-700 hover:bg-oxblood-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 dark:text-saffron-400 dark:hover:bg-night-700"><Check size={18} /></button>}
              </li>
            ))}
          </ul>
        ) : <div className="mt-8 rounded-2xl border border-line-200 p-6 text-center dark:border-night-700"><MessageCircle className="mx-auto text-ink-400 dark:text-night-muted" /><p className="mt-3 text-sm text-ink-600 dark:text-night-muted">You're all caught up. New matches and messages will appear here.</p></div>}
      </div>
    </AppShell>
  );
}
