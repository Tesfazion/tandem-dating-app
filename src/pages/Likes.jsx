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
import { useProfiles } from "../context/ProfilesContext";
import { useToast } from "../components/ui/Toast";
import profiles from "../data/profiles.json";

// People who liked me. First two visible, the rest blurred behind Plus.
export default function Likes() {
  const nav = useNavigate();
  const { showToast } = useToast();
  const { like, pass } = useProfiles();
  const [openProfile, setOpenProfile] = useState(null);

  const likedMe = profiles.filter((p) => p.likedMe);
  const visible = likedMe.slice(0, 2);
  const blurred = likedMe.slice(2);

  return (
    <AppShell>
      <div className="mx-auto max-w-[480px] px-4 pt-5">
        <h1 className="font-display text-2xl text-oxblood-700 dark:text-night-text">
          Likes
        </h1>
        <p className="mt-1 text-sm text-ink-500 dark:text-night-muted">
          {likedMe.length} people liked you recently.
        </p>

        {likedMe.length === 0 ? (
          <EmptyState
            title="No likes yet."
            body="Polish your prompts — a good answer gets more likes than a good photo."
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
                  <img
                    src={p.photos[0]}
                    alt={p.name}
                    loading="lazy"
                    className="h-56 w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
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
            onClose={() => setOpenProfile(null)}
            actions={
              <LikePassActions
                onLike={() => {
                  like(openProfile.id); // they already liked me → match logic applies
                  showToast(`Matched with ${openProfile.name.split(" ")[0]}!`);
                  setOpenProfile(null);
                }}
                onPass={() => {
                  pass(openProfile.id);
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

