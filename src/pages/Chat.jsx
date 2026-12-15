import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  MoreVertical,
  SendHorizontal,
  Check,
  CheckCheck,
  MapPin,
} from "lucide-react";
import AppShell from "../components/layout/AppShell";
import Avatar from "../components/ui/Avatar";
import VerifiedBadge from "../components/ui/VerifiedBadge";
import Chip from "../components/ui/Chip";
import BottomSheet from "../components/ui/BottomSheet";
import Modal from "../components/ui/Modal";
import Button from "../components/ui/Button";
import { useToast } from "../components/ui/Toast";
import { useProfiles } from "../context/ProfilesContext";
import { getCurrentLocation } from "../lib/geolocation";
import { useLanguage } from "../context/LanguageContext";
import { useAuth } from "../context/AuthContext";

// Chat screen for matched members.
export default function Chat() {
  const { id } = useParams();
  const nav = useNavigate();
  const { showToast } = useToast();
  const { conversations, profiles: allProfiles, liveMode, locationSharingAvailable, locationShares, sendMessage, shareLocation, revokeLocationShare, markRead, unmatch, block, reportMember } = useProfiles();
  const { t } = useLanguage();
  const { user } = useAuth();
  const [input, setInput] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirm, setConfirm] = useState(null); // 'report' | 'block' | 'unmatch'
  const [locationConsentOpen, setLocationConsentOpen] = useState(false);
  const [sharingLocation, setSharingLocation] = useState(false);
  const endRef = useRef(null);

  const profile = allProfiles.find((p) => p.id === id);
  const convo = conversations.find((c) => c.profileId === id || c.id === id);
  const messages = convo?.messages || [];
  const convoId = convo?.id;

  useEffect(() => {
    if (convoId && convo?.unread) markRead(convoId);
  }, [convoId, convo?.unread, markRead]);
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const send = async () => {
    if (!input.trim() || !convoId) return;
    try { await sendMessage(convoId, input.trim()); }
    catch (error) { showToast(error.message || "Message could not be sent", "error"); return; }
    setInput("");
  };

  const confirmLocationShare = async () => {
    setLocationConsentOpen(false);
    setSharingLocation(true);
    try {
      const coordinates = await getCurrentLocation();
      await shareLocation(convoId, coordinates);
      showToast(t("location.sent"));
    } catch (error) {
      console.error("Location share failed", error);
      showToast(t(`location.error.${error.code || "share_failed"}`), "error");
    } finally {
      setSharingLocation(false);
    }
  };

  const handleRevokeLocationShare = async (shareId) => {
    try {
      await revokeLocationShare(shareId);
      showToast(t("location.revoked"));
    } catch (error) {
      console.error("Location share revocation failed", error);
      showToast(t("location.error.revoke_failed"), "error");
    }
  };

  if (!profile) {
    return (
      <AppShell>
        <div className="p-8 text-center text-ink-500">
          This conversation no longer exists.
        </div>
      </AppShell>
    );
  }

  const starters = (profile.prompts || []).map(
    (p) => `About "${p.q}" — ${p.a.split(".")[0]}… really?`,
  );

  return (
    <AppShell>
      <div className="chat-screen mx-auto flex max-w-[480px] flex-col">
        {/* Header */}
        <header className="flex items-center gap-3 border-b border-line-200 bg-white px-4 py-3 dark:border-night-700 dark:bg-night-900">
          <button
            onClick={() => nav("/app/matches")}
            aria-label="Back to matches"
            className="min-h-11 min-w-11 rounded-full p-2 hover:bg-oxblood-100 dark:hover:bg-night-800"
          >
            <ChevronLeft className="rtl:rotate-180" size={20} strokeWidth={1.75} />
          </button>
          <Avatar src={profile.photos[0]} alt={profile.name} size={40} />
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1 truncate font-semibold text-ink-900 dark:text-night-text">
              {profile.name} {profile.verified && <VerifiedBadge size={15} />}
            </p>
            <p className="text-xs text-ink-500 dark:text-night-muted">
              Tandem member
            </p>
          </div>
          <button
            onClick={() => setMenuOpen(true)}
            aria-label="Conversation menu"
            className="min-h-11 min-w-11 rounded-full p-2 hover:bg-oxblood-100 dark:hover:bg-night-800"
          >
            <MoreVertical size={20} strokeWidth={1.75} />
          </button>
        </header>

        {/* Messages */}
        <div
          className="chat-message-list min-h-0 flex-1 space-y-2 overflow-y-auto px-4 py-4"
          role="log"
          aria-label={`Chat with ${profile.name}`}
        >
          {!convoId && <p role="note" className="rounded-xl border border-line-200 bg-white p-3 text-xs leading-5 text-ink-500">A conversation becomes available after you match.</p>}
          {messages.length === 0 && (
            <div className="py-8 text-center">
              <p className="font-display text-lg text-oxblood-700 dark:text-night-text">
                You matched with {profile.name.split(" ")[0]}
              </p>
              <p className="mt-1 text-sm text-ink-500 dark:text-night-muted">
                Start with one of their prompts — it works better than "hey".
              </p>
            </div>
          )}
          {messages.map((m, i) => (
            <div
              key={i}
              className={`flex ${m.from === "me" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[75%] rounded-[18px] px-4 py-2.5 text-[15px] ${
                  m.from === "me"
                    ? "rounded-ee-md bg-saffron-100 text-ink-900"
                    : "rounded-es-md bg-oxblood-100 text-ink-900 dark:bg-night-800 dark:text-night-text"
                }`}
              >
                {m.text}
                {m.from === "me" && (
                  <span className="ms-1.5 inline-flex align-middle text-ink-500">
                    {i === messages.length - 1 ? (
                      <Check size={13} strokeWidth={1.75} aria-label="Sent" />
                    ) : (
                      <CheckCheck
                        size={13}
                        strokeWidth={1.75}
                        aria-label="Read"
                      />
                    )}
                  </span>
                )}
              </div>
            </div>
          ))}
          {liveMode && locationShares.filter((share) => share.conversationId === convoId).map((share) => {
            const mapUrl = `https://www.openstreetmap.org/?mlat=${share.latitude}&mlon=${share.longitude}#map=16/${share.latitude}/${share.longitude}`;
            return (
              <div key={share.id} className={`flex ${share.senderId === user?.id ? "justify-end" : "justify-start"}`}>
                <div className="max-w-[85%] rounded-[18px] border border-line-200 bg-white p-3 text-sm dark:border-night-700 dark:bg-night-800">
                  <p className="flex items-center gap-2 font-semibold text-ink-900 dark:text-night-text">
                    <MapPin size={16} aria-hidden="true" />
                    {share.senderId === user?.id ? t("location.shared") : t("location.received")}
                  </p>
                  <p className="mt-1 text-xs text-ink-500 dark:text-night-muted">
                    {t("location.expires")} {new Date(share.expiresAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </p>
                  <a href={mapUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-oxblood-700 underline dark:text-saffron-500">
                    {t("location.openMap")}
                  </a>
                  <p className="text-[11px] text-ink-500 dark:text-night-muted">{t("location.externalMapNotice")}</p>
                  {share.senderId === user?.id && (
                    <button onClick={() => handleRevokeLocationShare(share.id)} className="mt-1 min-h-11 text-xs text-error underline">
                      {t("location.revoke")}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
          <div ref={endRef} />
        </div>

        {/* Conversation starters from their prompts */}
        {messages.length <= 1 && (
          <div className="flex gap-2 overflow-x-auto px-4 pb-2">
            {starters.map((s) => (
              <Chip
                key={s}
                onClick={() => setInput(s)}
                className="shrink-0 whitespace-nowrap"
              >
                {s}
              </Chip>
            ))}
          </div>
        )}

        {/* Composer */}
        <footer className="safe-bottom-composer flex items-center gap-2 border-t border-line-200 bg-white px-4 py-3 dark:border-night-700 dark:bg-night-900">
          {liveMode && locationSharingAvailable && convoId && (
            <button
              onClick={() => setLocationConsentOpen(true)}
              disabled={sharingLocation}
              aria-label={t("location.share")}
              className="min-h-11 min-w-11 rounded-full p-2.5 text-ink-500 hover:bg-oxblood-100 disabled:opacity-50 dark:hover:bg-night-800"
            >
              <MapPin size={20} strokeWidth={1.75} />
            </button>
          )}
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            disabled={!convoId || !liveMode}
            placeholder="Message…"
            aria-label="Message"
            className="h-11 flex-1 rounded-[14px] border border-line-200 bg-white px-4 text-base dark:border-night-700 dark:bg-night-800 dark:text-night-text"
          />
          <button
            onClick={send}
            aria-label="Send message"
            disabled={!convoId || !liveMode}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-saffron-500 text-ink-900 transition-transform active:scale-95 hover:bg-saffron-700 hover:text-white"
          >
            <SendHorizontal size={18} strokeWidth={1.75} />
          </button>
        </footer>
      </div>

      <Modal
        open={locationConsentOpen}
        onClose={() => setLocationConsentOpen(false)}
        title={t("location.confirmTitle")}
        footer={
          <>
            <Button variant="neutral" onClick={() => setLocationConsentOpen(false)}>{t("common.cancel")}</Button>
            <Button onClick={confirmLocationShare}>{t("location.confirmShare")}</Button>
          </>
        }
      >
        <p>{t("location.consent")}</p>
        <p className="mt-2">{t("location.privacy")}</p>
      </Modal>

      {/* Conversation menu: report / block / unmatch */}
      <BottomSheet
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        title={profile.name.split(" ")[0]}
      >
        <div className="space-y-1 text-sm">
          <button
            onClick={() => {
              setMenuOpen(false);
              setConfirm("report");
            }}
            className="w-full rounded-[14px] px-4 py-3 text-start hover:bg-oxblood-100 dark:hover:bg-night-800"
          >
            Report
          </button>
          <button
            onClick={() => {
              setMenuOpen(false);
              setConfirm("block");
            }}
            className="w-full rounded-[14px] px-4 py-3 text-start hover:bg-oxblood-100 dark:hover:bg-night-800"
          >
            Block
          </button>
          <button
            onClick={() => {
              setMenuOpen(false);
              setConfirm("unmatch");
            }}
            className="w-full rounded-[14px] px-4 py-3 text-start text-error hover:bg-saffron-100"
          >
            Unmatch
          </button>
        </div>
      </BottomSheet>

      <Modal
        open={!!confirm}
        onClose={() => setConfirm(null)}
        title={
          confirm === "unmatch"
            ? "Unmatch?"
            : confirm === "block"
              ? "Block this person?"
              : "Report this person?"
        }
        footer={
          <>
            <Button variant="neutral" onClick={() => setConfirm(null)}>
              Cancel
            </Button>
            <Button
              variant={confirm === "report" ? "primary" : "danger"}
              onClick={async () => {
                if (confirm === "unmatch") {
                  try { await unmatch(id); } catch (error) { showToast(error.message || "Could not unmatch", "error"); return; }
                  nav("/app/matches");
                } else if (confirm === "block") {
                  try { await block(id); } catch (error) { showToast(error.message || "Could not block", "error"); return; }
                  nav("/app/matches");
                } else if (confirm === "report") {
                  try { await reportMember(id, "other", null); }
                  catch (error) { showToast(error.message || "Report could not be submitted", "error"); return; }
                  showToast("Report submitted");
                  setConfirm(null);
                  return;
                }
                showToast(
                  confirm === "block" ? "Person blocked." : "Unmatched.",
                );
                setConfirm(null);
              }}
            >
              {confirm === "report"
                ? "Submit report"
                : confirm === "block"
                  ? "Block"
                  : "Unmatch"}
            </Button>
          </>
        }
      >
        <p>
          {confirm === "report" &&
            "Submitting sends this report to Tandem. If you are in immediate danger, contact local emergency services."}
          {confirm === "block" &&
            "This person will be hidden from your discovery and matches."}
          {confirm === "unmatch" &&
            "This ends your match and conversation with this person."}
        </p>
      </Modal>
    </AppShell>
  );
}

