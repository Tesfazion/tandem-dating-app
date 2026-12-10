import { useState } from "react";
import { motion } from "framer-motion";
import {
  X,
  Heart,
  MapPin,
  Briefcase,
  GraduationCap,
  ShieldOff,
} from "lucide-react";
import Chip from "../ui/Chip";
import Button from "../ui/Button";
import Modal from "../ui/Modal";
import { useToast } from "../ui/Toast";
import VerifiedBadge from "../ui/VerifiedBadge";
import { formatDistance } from "../../utils/format";
import { cn } from "../../utils/cn";

// Full-profile scrollable sheet: photos, prompt cards, interests, looking-for.
// Each prompt card has a "like this prompt" heart (comment optional).
export default function ProfileSheet({ profile, onClose, actions }) {
  const [likedPrompts, setLikedPrompts] = useState([]);
  const [commenting, setCommenting] = useState(null);
  const [comments, setComments] = useState({});
  const [showReport, setShowReport] = useState(false);
  const { showToast } = useToast();

  const togglePromptLike = (i) =>
    setLikedPrompts((s) =>
      s.includes(i) ? s.filter((x) => x !== i) : [...s, i],
    );

  return (
    <>
    <motion.div
      className="fixed inset-0 z-50 flex items-end justify-center bg-oxblood-900/50 md:items-center md:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={`Profile of ${profile.name}`}
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", stiffness: 320, damping: 34 }}
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[92vh] w-full max-w-[480px] overflow-y-auto rounded-t-[24px] bg-cream-50 dark:bg-night-900 md:rounded-[24px]"
      >
        {/* Photo gallery */}
        <div className="flex snap-x gap-1 overflow-x-auto rounded-t-[24px]">
          {profile.photos.map((src, i) => (
            <img
              key={i}
              src={src}
              alt={`${profile.name} photo ${i + 1}`}
              loading="lazy"
              className="h-80 w-[85%] shrink-0 snap-center object-cover first:rounded-tl-[24px] last:rounded-tr-[24px]"
            />
          ))}
        </div>
        <button
          onClick={onClose}
          aria-label="Close profile"
          className="absolute end-3 top-3 rounded-full bg-white/90 p-2 text-ink-900"
        >
          <X size={18} strokeWidth={1.75} />
        </button>

        {/* Identity */}
        <div className="px-5 pt-4">
          <div className="flex items-center gap-1.5">
            <h2 className="font-display text-2xl text-oxblood-700 dark:text-night-text">
              {profile.name}, {profile.age}
            </h2>
            {profile.verified && <VerifiedBadge size={20} />}
          </div>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-500 dark:text-night-muted">
            <MapPin size={14} strokeWidth={1.75} /> {profile.city} ·{" "}
            {formatDistance(profile.distanceKm)}
          </p>
          <div className="mt-3 space-y-1 text-sm text-ink-500 dark:text-night-muted">
            <p className="flex items-center gap-2">
              <Briefcase size={15} strokeWidth={1.75} /> {profile.job}
            </p>
            <p className="flex items-center gap-2">
              <GraduationCap size={15} strokeWidth={1.75} /> {profile.education}
            </p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {profile.interests.map((it) => (
              <Chip key={it}>{it}</Chip>
            ))}
          </div>
          <div className="mt-4 text-sm">
            <span className="text-ink-500 dark:text-night-muted">
              Looking for:{" "}
            </span>
            <span className="font-medium text-ink-900 dark:text-night-text">
              {profile.lookingFor}
            </span>
          </div>
        </div>

        {/* Prompt cards — the heart of Tandem */}
        <div className="mt-5 space-y-3 px-5">
          {profile.prompts.map((p, i) => (
            <div
              key={i}
              className="rounded-[20px] border border-line-200 bg-white p-4 dark:border-night-700 dark:bg-night-800"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-display text-base text-oxblood-700 dark:text-saffron-500">
                    {p.q}
                  </p>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-ink-900 dark:text-night-text">
                    {p.a}
                  </p>
                </div>
                <button
                  onClick={() => {
                    togglePromptLike(i);
                    setCommenting(commenting === i ? null : i);
                  }}
                  aria-label={
                    likedPrompts.includes(i)
                      ? "Unlike prompt"
                      : "Like this prompt"
                  }
                  aria-pressed={likedPrompts.includes(i)}
                  className="shrink-0 rounded-full p-2 hover:bg-saffron-100 dark:hover:bg-night-700"
                >
                  <Heart
                    size={18}
                    strokeWidth={1.75}
                    className={
                      likedPrompts.includes(i)
                        ? "fill-saffron-500 text-saffron-500"
                        : "text-ink-500"
                    }
                  />
                </button>
              </div>
              {commenting === i && (
                <input
                  autoFocus
                  placeholder="Add a comment…"
                  className="mt-3 h-10 w-full rounded-[14px] border border-line-200 px-3 text-sm dark:border-night-700 dark:bg-night-900"
                  value={comments[i] || ""}
                  onChange={(e) =>
                    setComments((c) => ({ ...c, [i]: e.target.value }))
                  }
                  onBlur={() => setCommenting(null)}
                />
              )}
            </div>
          ))}
        </div>

        {/* Languages + actions */}
        <div className="px-5 pb-6 pt-5">
          <p className="text-xs uppercase tracking-[0.12em] text-ink-500 dark:text-night-muted">
            Languages
          </p>
          <p className="mt-1 text-sm text-ink-900 dark:text-night-text">
            {profile.languages.join(", ")}
          </p>
          <div className="mt-5 flex gap-3">{actions}</div>
          <button
            className="mt-4 flex items-center gap-1.5 text-xs text-ink-500 dark:text-night-muted"
            onClick={() => setShowReport(true)}
          >
            <ShieldOff size={14} strokeWidth={1.75} /> Report or block
          </button>
        </div>
      </motion.div>
    </motion.div>
    <Modal
      open={showReport}
      onClose={() => setShowReport(false)}
      title={`Report ${profile.name.split(" ")[0]}?`}
      footer={
        <>
          <Button variant="neutral" onClick={() => setShowReport(false)}>Cancel</Button>
          <Button variant="danger" onClick={() => { setShowReport(false); showToast("Report sent. Our team will review it."); }}>Send report</Button>
        </>
      }
    >
      <p>Our team reviews every report. Your name stays private.</p>
    </Modal>
    </>
  );
}

// Convenience action pair used from the Likes page.
export function LikePassActions({ onLike, onPass, className }) {
  return (
    <div className={cn("flex w-full gap-3", className)}>
      <Button variant="neutral" className="flex-1" onClick={onPass}>
        Pass
      </Button>
      <Button className="flex-1" onClick={onLike}>
        Like
      </Button>
    </div>
  );
}

