import { motion, useMotionValue, useTransform } from "framer-motion";
import { MapPin, Heart } from "lucide-react";
import VerifiedBadge from "../ui/VerifiedBadge";
import { formatDistance } from "../../utils/format";

// One draggable card in the stack. Drag right = Like, left = Pass.
export default function SwipeCard({ profile, onDecide, isTop, cardIndex }) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-12, 12]); // card tilt while dragging
  const likeOpacity = useTransform(x, [40, 140], [0, 1]);
  const passOpacity = useTransform(x, [-140, -40], [1, 0]);

  const stackStyle = isTop
    ? {}
    : { scale: 1 - cardIndex * 0.04, y: cardIndex * 12 };

  return (
    <motion.div
      drag={isTop ? "x" : false}
      style={{ x, rotate, ...stackStyle, zIndex: 10 - cardIndex }}
      dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={(_, info) => {
        if (info.offset.x > 130) onDecide("like");
        else if (info.offset.x < -130) onDecide("pass");
      }}
      className="absolute inset-0 cursor-grab touch-pan-y overflow-hidden rounded-[24px] bg-night-900 card-shadow active:cursor-grabbing"
    >
      {profile.photos?.[0] ? <img
        src={profile.photos[0]}
        alt={`${profile.name}'s photo`}
        draggable={false}
        className="h-full w-full object-cover"
      /> : <div className="grid h-full w-full place-items-center bg-oxblood-100 font-display text-6xl text-oxblood-700 dark:bg-night-800 dark:text-night-text" aria-label="No profile photo">{profile.name?.[0] || "T"}</div>}
      {/* The only allowed gradient: plum overlay for readability */}
      <div className="photo-overlay pointer-events-none absolute inset-0" />

      {/* Swipe feedback labels */}
      <motion.span
        style={{ opacity: likeOpacity }}
        className="absolute start-5 top-6 -rotate-12 rounded-full border-2 border-saffron-500 px-4 py-1 font-display text-xl tracking-widest text-saffron-500"
      >
        LIKE
      </motion.span>
      <motion.span
        style={{ opacity: passOpacity }}
        className="absolute end-5 top-6 rotate-12 rounded-full border-2 border-white px-4 py-1 font-display text-xl tracking-widest text-white"
      >
        PASS
      </motion.span>

      {/* Bottom info */}
      <button
        onClick={() => !isTop || onDecide("open")}
        className="absolute inset-x-0 bottom-0 p-5 text-start"
        aria-label={`Open full profile of ${profile.name}`}
      >
        <div className="flex items-center gap-1.5">
          <h2 className="font-display text-2xl text-white">
            {profile.name}{profile.age ? `, ${profile.age}` : ""}
          </h2>
          {profile.verified && <VerifiedBadge size={18} />}
        </div>
        <p className="mt-0.5 flex items-center gap-1 text-sm text-white/85">
          <MapPin size={13} strokeWidth={1.75} /> {profile.city || "Location not provided"}
          {profile.distanceKm != null && <> · {formatDistance(profile.distanceKm)}</>}
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {(profile.interests || []).slice(0, 3).map((it) => (
            <span
              key={it}
              className="rounded-full border border-white/40 px-2.5 py-0.5 text-xs text-white/95"
            >
              {it}
            </span>
          ))}
        </div>
        <span className="mt-2 inline-flex items-center gap-1 text-xs text-white/70">
          <Heart size={12} strokeWidth={1.75} /> Tap to read prompts
        </span>
      </button>
    </motion.div>
  );
}

