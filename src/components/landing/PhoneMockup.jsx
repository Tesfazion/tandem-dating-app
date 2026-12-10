import { motion } from "framer-motion";
import { Heart, X, MessageCircle } from "lucide-react";
import VerifiedBadge from "../ui/VerifiedBadge";

// CSS-built phone mockup showing a real Discover-like card or chat screen.
export default function PhoneMockup({ variant = "discover", profile, className, delay = 0 }) {
  return (
    <motion.div
      initial={{ y: 24, opacity: 0 }}
      animate={{ y: [0, -8, 0], opacity: 1 }}
      transition={{
        y: { repeat: Infinity, duration: 5, ease: "easeInOut", delay },
        opacity: { duration: 0.6, delay },
      }}
      className={`w-[230px] shrink-0 overflow-hidden rounded-[32px] border-[6px] border-oxblood-900 bg-white shadow-[0_30px_60px_rgba(30,11,48,0.25)] dark:border-oxblood-700 ${className || ""}`}
    >
      {variant === "discover" ? <DiscoverScreen profile={profile} /> : <ChatScreen profile={profile} />}
    </motion.div>
  );
}

function DiscoverScreen({ profile }) {
  return (
    <div className="relative h-[420px]">
      <img src={profile.photos[0]} alt={profile.name} className="h-full w-full object-cover" loading="lazy" />
      <div className="photo-overlay absolute inset-0" />
      {/* Status bar */}
      <div className="absolute top-2 inset-x-4 flex justify-between text-[9px] text-white/90">
        <span>9:41</span>
        <span>●●●</span>
      </div>
      <div className="absolute bottom-3 inset-x-3">
        <div className="flex items-center gap-1">
          <p className="font-display text-lg text-white">
            {profile.name.split(" ")[0]}, {profile.age}
          </p>
          {profile.verified && <VerifiedBadge size={14} />}
        </div>
        <p className="text-[10px] text-white/80">{profile.city} · {profile.distanceKm} km away</p>
        <div className="mt-1.5 flex gap-1">
          {profile.interests.slice(0, 2).map((it) => (
            <span key={it} className="rounded-full border border-white/40 px-2 py-0.5 text-[8px] text-white">
              {it}
            </span>
          ))}
        </div>
      </div>
      {/* Action row */}
      <div className="absolute -bottom-5 inset-x-0 flex justify-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white shadow">
          <X size={15} strokeWidth={1.75} className="text-ink-500" />
        </span>
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-saffron-500 shadow">
          <Heart size={15} strokeWidth={1.75} className="text-ink-900" />
        </span>
      </div>
    </div>
  );
}

function ChatScreen({ profile }) {
  const msgs = [
    { from: "them", text: `Okay, your answer about ${profile.prompts?.[0]?.a?.split(" ").slice(0, 4).join(" ").toLowerCase() || "sundays"}… I need the full story.` },
    { from: "me", text: "Careful what you ask for. It involves two cats and a taxi." },
    { from: "them", text: "That deserves a coffee meeting. Thursday?" },
  ];
  return (
    <div className="flex h-[420px] flex-col bg-cream-50">
      {/* Header */}
      <div className="flex items-center gap-2 border-b border-line-200 bg-white px-3 py-2.5">
        <img src={profile.photos[0]} alt={profile.name} className="h-7 w-7 rounded-full object-cover" loading="lazy" />
        <div>
          <p className="text-[11px] font-semibold text-ink-900">{profile.name.split(" ")[0]}</p>
          <p className="text-[8px] text-ink-500">typing…</p>
        </div>
      </div>
      <div className="flex-1 space-y-1.5 p-3">
        <MessageCircle size={16} strokeWidth={1.75} className="mb-2 text-line-200" />
        {msgs.map((m, i) => (
          <div key={i} className={`flex ${m.from === "me" ? "justify-end" : "justify-start"}`}>
            <p
              className={`max-w-[80%] rounded-[12px] px-2.5 py-1.5 text-[9px] leading-snug ${
                m.from === "me" ? "bg-saffron-100 text-ink-900" : "bg-oxblood-100 text-ink-900"
              }`}
            >
              {m.text}
            </p>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-1.5 border-t border-line-200 bg-white px-3 py-2">
        <span className="h-5 flex-1 rounded-full bg-cream-50" />
        <span className="h-5 w-5 rounded-full bg-saffron-500" />
      </div>
    </div>
  );
}

