import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Lock } from "lucide-react";
import AppShell from "../components/layout/AppShell";
import ProfileSheet, {
  LikePassActions,
} from "../components/discover/ProfileSheet";
import EmptyState from "../components/ui/EmptyState";
import Button from "../components/ui/Button";
import LiveLoadState from "../components/ui/LiveLoadState";
import { useProfiles } from "../context/ProfilesContext";
import { useToast } from "../components/ui/Toast";
import { useAuth } from "../context/AuthContext";

// People who liked me. First two visible, the rest blurred behind Plus.
export default function Likes() {
  const nav = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();
  const { acceptLike, pass, blockedIds, isPlus, incomingLikes, liveMode, liveLoading, liveError, retryLiveLoad } = useProfiles();
  const [openProfile, setOpenProfile] = useState(null);

  const likedMe = liveMode ? incomingLikes : incomingLikes.filter((p) => !blockedIds.includes(p.id));
  const visible = liveMode || isPlus ? likedMe : likedMe.slice(0, 2);
  const blurred = liveMode || isPlus ? [] : likedMe.slice(2);

  return (
    <AppShell>
      <div className="mx-auto max-w-[480px] px-4 pt-5">
        <h1 className="font-display text-2xl text-oxblood-700 dark:text-night-text">
          Likes
        </h1>
        <p className="mt-1 text-sm text-ink-500 dark:text-night-muted">
          {likedMe.length} people liked you recently.
        </p>

        {liveMode && (liveLoading || liveError) ? <LiveLoadState loading={liveLoading} error={liveError} onRetry={retryLiveLoad} label="Loading likes…" /> : likedMe.length === 0 ? (
          <EmptyState
            title="No likes yet."
            body={liveMode ? "When another approved member likes your profile, they’ll appear here." : "Polish your prompts — a good answer gets more likes than a good photo."}
            action={
              <Button onClick={() => nav("/app/discover")}>
                Go to Discover
              </Button>
            }
          />
        ) : (
          <>
            <div className="mt-5 grid grid-cols-2 gap-3">
              {visible.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setOpenProfile(p)}
                  className="group relative overflow-hidden rounded-[20px] text-start"
                >
                  {p.photos?.[0] ? <img src={p.photos[0]} alt={p.name} loading="lazy" className="h-56 w-full object-cover transition-transform duration-300 group-hover:scale-105" /> : <div className="grid h-56 place-items-center bg-oxblood-100 font-display text-4xl text-oxblood-700 dark:bg-night-800 dark:text-night-text" aria-hidden="true">{p.name?.[0]}</div>}
                  <div className="photo-overlay absolute inset-0" />
                  <div className="absolute bottom-3 start-3 end-3">
                    <p className="font-display text-lg text-white">
                      {p.name.split(" ")[0]}, {p.age}
                    </p>
                    <p className="text-xs text-white/80">{p.city}</p>
                  </div>
                </button>
              ))}
              {blurred.map((p, i) => (
                <div
                  key={p.id}
                  className="relative overflow-hidden rounded-[20px]"
                >
                  <img
                    src={p.photos[0]}
                    alt=""
                    loading="lazy"
                    className="h-56 w-full object-cover blur-md"
                  />
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-oxblood-900/40 text-center">
                    {i === 0 && (
                      <>
                        <Lock
                          size={20}
                          strokeWidth={1.75}
                          className="text-white"
                        />
                        <p className="mt-2 px-3 text-xs text-white">
                          See everyone who liked you with Plus
                        </p>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
            {blurred.length > 0 && (
              <Button
                variant="secondary"
                className="mt-4 w-full"
                onClick={() => nav("/app/plus")}
              >
                See everyone with Plus
              </Button>
            )}
          </>
        )}
      </div>

      <AnimatePresence>
        {openProfile && (
          <ProfileSheet
            profile={openProfile}
            viewer={user}
            onClose={() => setOpenProfile(null)}
            actions={
              <LikePassActions
                onLike={async () => {
                  try { await acceptLike(openProfile.id); }
                  catch (error) { showToast(error.message || "Could not accept this like", "error"); return; }
                  showToast(`Matched with ${openProfile.name.split(" ")[0]}!`);
                  setOpenProfile(null);
                }}
                onPass={async () => {
                  try { await pass(openProfile.id); }
                  catch (error) { showToast(error.message || "Could not pass on this like", "error"); return; }
                  setOpenProfile(null);
                }}
              />
            }
          />
        )}
      </AnimatePresence>
    </AppShell>
  );
}

