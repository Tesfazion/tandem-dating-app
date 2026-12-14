import { useMemo, useState, useCallback, useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Heart, X, Sparkles, SlidersHorizontal, RotateCcw } from "lucide-react";
import AppShell from "../components/layout/AppShell";
import SwipeCard from "../components/discover/SwipeCard";
import ProfileSheet from "../components/discover/ProfileSheet";
import MatchOverlay from "../components/discover/MatchOverlay";
import FilterSheet from "../components/discover/FilterSheet";
import { getActiveFilterLabels } from "../components/discover/filterUtils";
import BottomSheet from "../components/ui/BottomSheet";
import Button from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import LiveLoadState from "../components/ui/LiveLoadState";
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
    superLikesUsed,
    isPlus,
    undoLastPass,
    clearNewMatch,
    resetDemo,
    passedIds,
    liveMode,
    liveLoading,
    liveError,
    retryLiveLoad,
  } = useProfiles();
  const [filters, setFilters] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [filterSession, setFilterSession] = useState(0);
  const [openProfile, setOpenProfile] = useState(null);
  const [matched, setMatched] = useState(null);
  const [showUndoUpsell, setShowUndoUpsell] = useState(false);

  const superlikesLeft = isPlus ? "∞" : Math.max(0, 3 - superLikesUsed);
  const activeFilterLabels = getActiveFilterLabels(filters);
  const openFilterSheet = () => {
    setFilterSession((session) => session + 1);
    setShowFilters(true);
  };

  // Deck = profiles not yet passed, optionally filtered.
  const deck = useMemo(() => {
    if (filters) {
      return available.filter(
        (p) =>
          (p.age == null || (p.age >= filters.ageMin && p.age <= filters.ageMax)) &&
          p.distanceKm <= filters.maxDistance &&
          (filters.city === "Anywhere" || p.city === filters.city) &&
          (filters.interestedIn === "Everyone" ||
            (filters.interestedIn === "Men" && ["man", "men"].includes(p.gender.toLowerCase())) ||
            (filters.interestedIn === "Women" && ["woman", "women"].includes(p.gender.toLowerCase()))) &&
          (!filters.verifiedOnly || p.verified),
      );
    }
    return available;
  }, [available, filters]);

  const decide = useCallback(
    async (action) => {
      const current = deck[0];
      if (!current) return;
      if (action === "like") {
        try {
          const isMatch = await like(current.id);
          if (isMatch) setMatched(current);
          else showToast(`You liked ${current.name.split(" ")[0]}`);
        } catch (error) { showToast(error.message || "Like could not be sent", "error"); }
      } else if (action === "super") {
        if (liveMode) { showToast("Super Likes are not available for live accounts yet", "error"); return; }
        const result = superLike(current.id);
        if (result.limited) {
          showToast("No super likes left — upgrade to Plus", "error");
          return;
        }
        if (result.matched) setMatched(current);
        else showToast(`Super like sent to ${current.name.split(" ")[0]}. This sample profile has not liked you.`);
      } else {
        pass(current.id);
      }
    },
    [deck, like, pass, superLike, showToast, liveMode],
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
    if (passedIds.length === 0) {
      showToast("There is no recent pass to undo", "error");
      return;
    }
    if (!isPlus) {
      setShowUndoUpsell(true);
      return;
    }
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
      <div className="discover-screen mx-auto flex max-w-120 flex-col px-4 pt-4">
        {/* Header row */}
        <div className="mb-3 flex items-center justify-between">
          <h1 className="font-display text-2xl text-oxblood-700 dark:text-night-text">
            Discover
          </h1>
          <div className="flex items-center gap-2">
            <button
              onClick={handleUndo}
              aria-label="Undo last pass"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-line-200 bg-white text-ink-500 disabled:opacity-40 dark:border-night-700 dark:bg-night-800"
            >
              <RotateCcw size={18} strokeWidth={1.75} />
            </button>
            <button
              onClick={openFilterSheet}
              aria-label={activeFilterLabels.length ? `Open filters, ${activeFilterLabels.length} active` : "Open filters"}
              className="relative flex h-11 w-11 items-center justify-center rounded-full border border-line-200 bg-white text-ink-500 dark:border-night-700 dark:bg-night-800"
            >
              <SlidersHorizontal size={18} strokeWidth={1.75} />{activeFilterLabels.length > 0 && <span className="absolute -end-1 -top-1 grid h-4 w-4 place-items-center rounded-full bg-oxblood-700 text-[9px] font-bold text-white">{activeFilterLabels.length}</span>}
            </button>
          </div>
        </div>
        {activeFilterLabels.length > 0 && <div className="mb-2 flex items-center gap-2 overflow-x-auto text-[11px] text-ink-500" aria-live="polite">
          <span className="shrink-0 font-semibold">Filters:</span>
          <span className="truncate">{activeFilterLabels.join(" · ")}</span>
          <button onClick={() => setFilters(null)} className="shrink-0 font-semibold text-oxblood-700 underline underline-offset-2">Clear</button>
        </div>}

        {/* Card stack */}
        <div className="discover-card-stack relative min-h-0 flex-1">
          {liveMode && (liveLoading || liveError) ? <LiveLoadState loading={liveLoading} error={liveError} onRetry={retryLiveLoad} label="Loading approved profiles…" /> : visible.length === 0 ? (
            <EmptyState
              title={liveMode ? "No approved profiles yet." : "You're all caught up."}
              body={liveMode ? "We’ll show people here after their profiles are approved and they match your preferences." : available.length === 0 ? "You have reached the end of this fictional sample deck." : "No sample profiles match these filters. Clear filters to see the full demo deck."}
              action={
                <div className="flex flex-col gap-2">
                  {!liveMode && available.length > 0 && <Button variant="secondary" onClick={() => setFilters(null)}>Clear filters</Button>}
                  {!liveMode && <Button onClick={() => { resetDemo(); setFilters(null); showToast("Demo deck reset"); }}>Reset demo deck</Button>}
                </div>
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
          <div className="safe-bottom-action flex items-center justify-center gap-4 py-4">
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
              className="relative flex h-12 w-12 items-center justify-center rounded-full border border-saffron-500 text-saffron-700 transition-transform active:scale-95"
            >
              <Sparkles size={20} strokeWidth={1.75} />
              <span className="absolute -top-1 -inset-e-1 flex h-5 w-5 items-center justify-center rounded-full bg-oxblood-700 text-[10px] font-semibold text-white">
                {superlikesLeft}
              </span>
            </button>
            <button
              onClick={() => decide("like")}
              aria-label="Like"
              className="flex h-16 w-16 items-center justify-center rounded-full bg-saffron-500 text-ink-900 transition-transform active:scale-95 hover:bg-saffron-700 hover:text-white"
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
            viewer={user}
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
        key={filterSession}
        open={showFilters}
        onClose={() => setShowFilters(false)}
        value={filters}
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

