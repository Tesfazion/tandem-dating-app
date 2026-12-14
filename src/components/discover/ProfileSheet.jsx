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
import { useProfiles } from "../../context/ProfilesContext";
import VerifiedBadge from "../ui/VerifiedBadge";
import { formatDistance } from "../../utils/format";
import { cn } from "../../utils/cn";

// Full-profile scrollable sheet: photos, prompt cards, interests, looking-for.
// Each prompt card has a "like this prompt" heart (comment optional).
export default function ProfileSheet({ profile, viewer, onClose, actions }) {
  const [commenting, setCommenting] = useState(null);
  const [comments, setComments] = useState({});
  const [showReport, setShowReport] = useState(false);
  const { showToast } = useToast();
  const { promptReactions, savePromptReaction, removePromptReaction } = useProfiles();
  const reactions = promptReactions[profile.id] || {};
  const sharedInterests = viewer?.interests?.length
    ? profile.interests.filter((interest) => viewer.interests.includes(interest))
    : [];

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
              className="h-80 w-[85%] shrink-0 snap-center object-cover first:rounded-ss-[24px] last:rounded-se-[24px]"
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
              {profile.name}{profile.age ? `, ${profile.age}` : ""}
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
          {viewer && <section aria-label="Shared sparks" className="mt-4 rounded-2xl border border-[#ead8c9] bg-[#fff5eb] p-4">
            <p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#8e3f36]">Shared sparks · preview</p>
            {sharedInterests.length > 0
              ? <><p className="mt-1.5 text-sm font-medium text-[#32151f]">You both picked</p><div className="mt-2 flex flex-wrap gap-2">{sharedInterests.map((interest) => <Chip key={interest} selected>{interest}</Chip>)}</div></>
              : <p className="mt-1.5 text-sm leading-5 text-[#71666a]">No shared interest tags yet. Add interests to your demo profile to compare.</p>}
            <p className="mt-2 text-[10px] leading-4 text-[#71666a]">Shared interests are conversation cues, not a compatibility score or promise.</p>
          </section>}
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
                {actions && <button
                  onClick={() => {
                    if (Object.hasOwn(reactions, i)) {
                      removePromptReaction(profile.id, i);
                      setCommenting(null);
                      showToast("Prompt like removed from this local demo.");
                    } else {
                      setCommenting(commenting === i ? null : i);
                      setComments((current) => ({ ...current, [i]: reactions[i] || "" }));
                    }
                  }}
                  aria-label={
                    Object.hasOwn(reactions, i)
                      ? "Remove prompt like"
                      : "Like this prompt"
                  }
                  aria-pressed={Object.hasOwn(reactions, i)}
                  className="shrink-0 rounded-full p-2 hover:bg-saffron-100 dark:hover:bg-night-700"
                >
                  <Heart
                    size={18}
                    strokeWidth={1.75}
                    className={
                      Object.hasOwn(reactions, i)
                        ? "fill-saffron-500 text-saffron-500"
                        : "text-ink-500"
                    }
                  />
                </button>}
              </div>
              {commenting === i && (
                <div className="mt-3">
                  <label className="sr-only" htmlFor={`prompt-comment-${profile.id}-${i}`}>Optional comment on this prompt</label>
                  <input
                    id={`prompt-comment-${profile.id}-${i}`}
                    placeholder="Add a comment (optional)…"
                    className="h-10 w-full rounded-[14px] border border-line-200 px-3 text-sm dark:border-night-700 dark:bg-night-900"
                    value={comments[i] || ""}
                    maxLength={180}
                    onChange={(e) => setComments((c) => ({ ...c, [i]: e.target.value }))}
                  />
                  <div className="mt-2 flex items-center justify-end gap-2">
                    <Button variant="neutral" size="sm" onClick={() => setCommenting(null)}>Cancel</Button>
                    <Button size="sm" onClick={() => {
                      savePromptReaction(profile.id, i, (comments[i] || "").trim());
                      setCommenting(null);
                      showToast("Prompt-like preview saved on this device; no one was notified.");
                    }}>Send preview</Button>
                  </div>
                </div>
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
            <ShieldOff size={14} strokeWidth={1.75} /> Report sample profile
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
      <Button variant="neutral" onClick={() => { setShowReport(false); showToast("No report was sent. This demo has no moderation service.", "error"); }}>Close demo notice</Button>
        </>
      }
    >
      <p>This prototype cannot send or review reports. No moderation team will be notified.</p>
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

