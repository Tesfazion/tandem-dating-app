import {
  ShieldCheck,
  Heart,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import AppShell from "../components/layout/AppShell";
import Avatar from "../components/ui/Avatar";
import { useProfiles } from "../context/ProfilesContext";
import profiles from "../data/profiles.json";

// Notification feed built from live app state (likes + matches) plus tips.
export default function Notifications() {
  const { likedIds, matchedIds } = useProfiles();
  const byId = Object.fromEntries(profiles.map((p) => [p.id, p]));

  const items = [
    ...matchedIds.map((id) => ({
      id: `match-${id}`,
      icon: Sparkles,
      text: `You matched with ${byId[id]?.name.split(" ")[0] || "someone"}. Say hello!`,
      time: "recently",
      profileId: id,
    })),
    ...likedIds
      .slice(-4)
      .reverse()
      .map((id) => ({
        id: `like-${id}`,
        icon: Heart,
        text: `${byId[id]?.name.split(" ")[0] || "Someone"} liked your profile.`,
        time: "recently",
        profileId: id,
      })),
    {
      id: "tip-1",
      icon: ShieldCheck,
      text: "Safety tip: keep chats in Tandem until you've video-called.",
      time: "2d ago",
    },
    {
      id: "tip-2",
      icon: MessageCircle,
      text: "Profiles with 3 answered prompts get 2× more matches.",
      time: "3d ago",
    },
  ];

  return (
    <AppShell>
      <div className="mx-auto max-w-120 px-4 pt-5">
        <h1 className="font-display text-2xl text-oxblood-700 dark:text-night-text">
          Notifications
        </h1>
        <ul className="mt-4 divide-y divide-line-200 dark:divide-night-700">
          {items.map((n) => (
            <li key={n.id} className="flex items-start gap-3 py-4">
              {n.profileId ? (
                <Avatar src={byId[n.profileId]?.photos[0]} alt="" size={44} />
              ) : (
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-oxblood-100 dark:bg-night-800">
                  <n.icon
                    size={20}
                    strokeWidth={1.75}
                    className="text-oxblood-700 dark:text-saffron-500"
                  />
                </span>
              )}
              <div className="flex-1">
                <p className="text-sm text-ink-900 dark:text-night-text">
                  {n.text}
                </p>
                <p className="mt-0.5 text-xs text-ink-500 dark:text-night-muted">
                  {n.time}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </AppShell>
  );
}

