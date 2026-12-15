import { useState } from "react";
import { motion } from "framer-motion";
import { X, MapPin, ShieldOff } from "lucide-react";
import Chip from "../ui/Chip";
import Button from "../ui/Button";
import Modal from "../ui/Modal";
import { useToast } from "../ui/Toast";
import { useProfiles } from "../../context/ProfilesContext";
import VerifiedBadge from "../ui/VerifiedBadge";
import { formatDistance } from "../../utils/format";
import { cn } from "../../utils/cn";

// Full-profile scrollable sheet: photos, prompt cards, interests, looking-for.
export default function ProfileSheet({ profile, viewer, onClose, actions }) {
  const [showReport, setShowReport] = useState(false);
  const [reportReason, setReportReason] = useState("harassment");
  const [reportDetails, setReportDetails] = useState("");
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const { showToast } = useToast();
  const { reportMember } = useProfiles();
  const sharedInterests = viewer?.interests?.length
    ? (profile.interests || []).filter((interest) => viewer.interests.includes(interest))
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
          {(profile.photos || []).map((src, i) => (
            <img
              key={i}
              src={src}
              alt={`${profile.name} photo ${i + 1}`}
              loading="lazy"
              className="h-80 w-[85%] shrink-0 snap-center object-cover first:rounded-ss-[24px] last:rounded-se-[24px]"
            />
          ))}
          {!profile.photos?.length && <div className="grid h-80 w-full shrink-0 place-items-center bg-oxblood-100 font-display text-6xl text-oxblood-700 dark:bg-night-800 dark:text-night-text">{profile.name?.[0] || "T"}</div>}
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
            <MapPin size={14} strokeWidth={1.75} /> {profile.city || "Location not provided"}{profile.distanceKm != null ? ` · ${formatDistance(profile.distanceKm)}` : ""}
          </p>
          {(profile.job || profile.education) && <div className="mt-3 space-y-1 text-sm text-ink-500 dark:text-night-muted">
            {profile.job && <p>{profile.job}</p>}
            {profile.education && <p>{profile.education}</p>}
          </div>}
          <div className="mt-4 flex flex-wrap gap-2">
            {(profile.interests || []).map((it) => (
              <Chip key={it}>{it}</Chip>
            ))}
          </div>
          {viewer && <section aria-label="Shared sparks" className="mt-4 rounded-2xl border border-[#ead8c9] bg-[#fff5eb] p-4">
            <p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#8e3f36]">Shared interests</p>
            {sharedInterests.length > 0
              ? <><p className="mt-1.5 text-sm font-medium text-[#32151f]">You both picked</p><div className="mt-2 flex flex-wrap gap-2">{sharedInterests.map((interest) => <Chip key={interest} selected>{interest}</Chip>)}</div></>
              : <p className="mt-1.5 text-sm leading-5 text-[#71666a]">No shared interests yet.</p>}
            <p className="mt-2 text-[10px] leading-4 text-[#71666a]">Shared interests are conversation cues, not a compatibility score or promise.</p>
          </section>}
          {profile.lookingFor && <div className="mt-4 text-sm">
            <span className="text-ink-500 dark:text-night-muted">
              Looking for:{" "}
            </span>
            <span className="font-medium text-ink-900 dark:text-night-text">
              {profile.lookingFor}
            </span>
          </div>}
        </div>

        {/* Prompt cards — the heart of Tandem */}
        <div className="mt-5 space-y-3 px-5">
          {(profile.prompts || []).map((p, i) => (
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
              </div>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="px-5 pb-6 pt-5">
          <div className="mt-5 flex gap-3">{actions}</div>
          {viewer?.id !== profile.id && <button
            className="mt-4 flex items-center gap-1.5 text-xs text-ink-500 dark:text-night-muted"
            onClick={() => setShowReport(true)}
          >
            <ShieldOff size={14} strokeWidth={1.75} /> Report member
          </button>}
        </div>
      </motion.div>
    </motion.div>
    <Modal
      open={showReport}
      onClose={() => setShowReport(false)}
      title={`Report ${profile.name.split(" ")[0]}?`}
      footer={<>
        <Button variant="neutral" onClick={() => setShowReport(false)}>Cancel</Button>
        <Button disabled={reportSubmitting || reportDetails.length > 4000} onClick={async () => {
          setReportSubmitting(true);
          try {
            await reportMember(profile.id, reportReason, reportDetails.trim() || null);
            setShowReport(false);
            setReportDetails("");
            showToast("Report submitted");
          } catch (error) {
            showToast(error.message || "Report could not be submitted", "error");
          } finally {
            setReportSubmitting(false);
          }
        }}>{reportSubmitting ? "Submitting…" : "Submit report"}</Button>
      </>}
    >
      <label className="block text-sm font-medium" htmlFor="report-reason">Reason</label>
      <select id="report-reason" value={reportReason} onChange={(event) => setReportReason(event.target.value)} className="mt-1 h-11 w-full rounded-xl border border-line-200 bg-white px-3 text-ink-900">
        <option value="harassment">Harassment or bullying</option>
        <option value="inappropriate_content">Inappropriate content</option>
        <option value="fake_profile">Fake profile</option>
        <option value="spam">Spam or scam</option>
        <option value="other">Other</option>
      </select>
      <label className="mt-4 block text-sm font-medium" htmlFor="report-details">Additional details (optional)</label>
      <textarea id="report-details" value={reportDetails} maxLength={4000} onChange={(event) => setReportDetails(event.target.value)} className="mt-1 min-h-24 w-full rounded-xl border border-line-200 bg-white p-3 text-ink-900" />
      <p className="mt-2 text-xs">Your report is submitted to Tandem for handling based on service operations. If you are in immediate danger, contact local emergency services.</p>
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

