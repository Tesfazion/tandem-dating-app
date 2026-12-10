import { useMemo, useState, useCallback, useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Heart, X, Sparkles, SlidersHorizontal, RotateCcw } from "lucide-react";
import AppShell from "../components/layout/AppShell";
import SwipeCard from "../components/discover/SwipeCard";
import ProfileSheet from "../components/discover/ProfileSheet";
import MatchOverlay from "../components/discover/MatchOverlay";
import FilterSheet from "../components/discover/FilterSheet";
import BottomSheet from "../components/ui/BottomSheet";
import Button from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import { useProfiles } from "../context/ProfilesContext";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/ui/Toast";

export default function Discover() {
  const nav = useNavigate();
  const { showToast } = useToast();
  const { user } = useAuth();
  const {
    available,
    like,
    pass,
    superLike,
    undoLastPass,
    clearNewMatch,
  } = useProfiles();
  const [filters, setFilters] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [openProfile, setOpenProfile] = useState(null);
  const [matched, setMatched] = useState(null);
  const [showUndoUpsell, setShowUndoUpsell] = useState(false);

  const superlikesLeft = 3; // mock allowance; Plus removes limits

  // Deck = profiles not yet passed, optionally filtered.
  const deck = useMemo(() => {
    if (filters) {
      return available.filter(
        (p) =>
          p.age >= filters.ageMin &&
          p.age <= filters.ageMax &&
          p.distanceKm <= filters.maxDistance &&
          (filters.city === "Anywhere" || p.city === filters.city) &&
          (!filters.verifiedOnly || p.verified),
      );
    }
    return available;
  }, [available, filters]);

  const decide = useCallback(
    (action) => {
      const current = deck[0];
      if (!current) return;
      if (action === "like") {
        const isMatch = like(current.id); // context handles ~35% match logic
        if (isMatch) setMatched(current);
        else showToast(`You liked ${current.name.split(" ")[0]}`);
      } else if (action === "super") {
        if (superlikesLeft <= 0) {
          showToast("No super likes left — upgrade to Plus", "error");
          return;
        }
        superLike(current.id);
        setMatched(current); // super like always becomes a match here
      } else {
        pass(current.id);
        setTimeout(() => setShowUndoUpsell(true), 400);
      }
    },
    [deck, like, pass, superLike, superlikesLeft, showToast],
  );

  // Keyboard alternatives for swiping (accessibility).
  useEffect(() => {
    const onKey = (e) => {
      if (openProfile || matched) return;
      if (e.key === "ArrowRight") decide("like");
      if (e.key === "ArrowLeft") decide("pass");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openProfile, matched, decide]);

  const handleUndo = () => {
    undoLastPass();
    showToast("Last pass undone");
  };

  const me = useMemo(
    () => ({
      name: user?.name || "You",
      photos: user?.photos || [
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=900&q=80&auto=format&fit=crop",
      ],
    }),
    [user],
  );

  const visible = deck.slice(0, 3); // render top 3 only, preload next cards

  return (
    <AppShell>
      <div className="mx-auto flex h-[calc(100vh-140px)] max-w-120 flex-col px-4 pt-4 md:h-[calc(100vh-40px)]">
        {/* Header row */}
        <div className="mb-3 flex items-center justify-between">
          <h1 className="font-display text-2xl text-plum-700 dark:text-night-text">
            Discover
          </h1>
          <div className="flex items-center gap-2">
            <button
              onClick={handleUndo}
              aria-label="Undo last pass"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-line-200 bg-white text-ink-500 disabled:opacity-40 dark:border-night-700 dark:bg-night-800"
            >
              <RotateCcw size={18} strokeWidth={1.75} />
            </button>
            <button
              onClick={() => setShowFilters(true)}
              aria-label="Open filters"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-line-200 bg-white text-ink-500 dark:border-night-700 dark:bg-night-800"
            >
              <SlidersHorizontal size={18} strokeWidth={1.75} />
            </button>
          </div>
        </div>

        {/* Card stack */}
        <div className="relative flex-1">
          {visible.length === 0 ? (
            <EmptyState
              title="You're all caught up."
              body="New people arrive daily. Adjust your filters or check back tomorrow."
              action={
                <Button onClick={() => setShowFilters(true)}>
                  Adjust filters
                </Button>
              }
            />
          ) : (
            visible.map((p, i) => (
              <SwipeCard
                key={p.id}
                profile={p}
                cardIndex={i}
                isTop={i === 0}
                onDecide={(a) => (a === "open" ? setOpenProfile(p) : decide(a))}
              />
            ))
          )}
        </div>

        {/* Action row */}
        {visible.length > 0 && (
          <div className="flex items-center justify-center gap-4 py-4 safe-bottom">
            <button
              onClick={() => decide("pass")}
              aria-label="Pass"
              className="flex h-14 w-14 items-center justify-center rounded-full border border-line-200 bg-white text-ink-500 transition-transform active:scale-95 dark:border-night-700 dark:bg-night-800"
            >
              <X size={24} strokeWidth={1.75} />
            </button>
            <button
              onClick={() => decide("super")}
              aria-label="Super like"
              className="relative flex h-12 w-12 items-center justify-center rounded-full border border-persimmon-500 text-persimmon-700 transition-transform active:scale-95"
            >
              <Sparkles size={20} strokeWidth={1.75} />
              <span className="absolute -top-1 -inset-e-1 flex h-5 w-5 items-center justify-center rounded-full bg-plum-700 text-[10px] font-semibold text-white">
                {superlikesLeft}
              </span>
            </button>
            <button
              onClick={() => decide("like")}
              aria-label="Like"
              className="flex h-16 w-16 items-center justify-center rounded-full bg-persimmon-500 text-ink-900 transition-transform active:scale-95 hover:bg-persimmon-700 hover:text-white"
            >
              <Heart size={26} strokeWidth={1.75} />
            </button>
          </div>
        )}
      </div>

      {/* Sheets and overlays */}
      <AnimatePresence>
        {openProfile && (
          <ProfileSheet
            profile={openProfile}
            onClose={() => setOpenProfile(null)}
            actions={
              <>
                <Button
                  variant="neutral"
                  className="flex-1"
                  onClick={() => {
                    setOpenProfile(null);
                    decide("pass");
                  }}
                >
                  Pass
                </Button>
                <Button
                  className="flex-1"
                  onClick={() => {
                    setOpenProfile(null);
                    decide("like");
                  }}
                >
                  Like
                </Button>
              </>
            }
          />
        )}
        {matched && (
          <MatchOverlay
            me={me}
            them={matched}
            onSayHello={() => {
              clearNewMatch(matched.id);
              nav(`/app/chat/${matched.id}`);
            }}
            onKeepBrowsing={() => {
              clearNewMatch(matched.id);
              setMatched(null);
            }}
          />
        )}
      </AnimatePresence>

      <FilterSheet
        open={showFilters}
        onClose={() => setShowFilters(false)}
        onApply={(f) => {
          setFilters(f);
          setShowFilters(false);
        }}
      />

      {/* Undo upsell (Plus feature) */}
      <BottomSheet
        open={showUndoUpsell}
        onClose={() => setShowUndoUpsell(false)}
        title="Undo is a Plus thing"
      >
        <p className="text-sm text-ink-500 dark:text-night-muted">
          Passed someone you meant to like? Plus lets you undo your last pass —
          and see who already liked you.
        </p>
        <Button
          className="mt-4 w-full"
          onClick={() => {
            setShowUndoUpsell(false);
            nav("/app/plus");
          }}
        >
          Try Tandem Plus
        </Button>
      </BottomSheet>
    </AppShell>
  );
}
