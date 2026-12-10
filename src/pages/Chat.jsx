import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  MoreVertical,
  ImagePlus,
  SendHorizontal,
  Check,
  CheckCheck,
} from "lucide-react";
import { motion } from "framer-motion";
import AppShell from "../components/layout/AppShell";
import Avatar from "../components/ui/Avatar";
import VerifiedBadge from "../components/ui/VerifiedBadge";
import Chip from "../components/ui/Chip";
import BottomSheet from "../components/ui/BottomSheet";
import Modal from "../components/ui/Modal";
import Button from "../components/ui/Button";
import { useToast } from "../components/ui/Toast";
import { useProfiles } from "../context/ProfilesContext";
import profiles from "../data/profiles.json";
import promptsData from "../data/prompts.json";

// Chat screen: simulated replies, conversation starters from their prompts,
// read receipts, typing indicator, report/block menu.
export default function Chat() {
  const { id } = useParams();
  const nav = useNavigate();
  const { showToast } = useToast();
  const { conversations, sendMessage, markRead, unmatch } = useProfiles();
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirm, setConfirm] = useState(null); // 'report' | 'block' | 'unmatch'
  const endRef = useRef(null);

  const profile = profiles.find((p) => p.id === id);
  const convo = conversations.find((c) => c.profileId === id || c.id === id);
  const messages = convo?.messages || [];
  const convoId = convo?.id;

  useEffect(() => {
    if (convoId && convo?.unread) markRead(convoId);
  }, [convoId, convo?.unread, markRead]);
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, typing]);

  const send = () => {
    if (!input.trim()) return;
    sendMessage(convoId, input.trim());
    setInput("");
    // Simulated reply: typing 1–3s, then a natural response.
    setTyping(true);
    const delay = 1000 + Math.random() * 2000;
    setTimeout(() => {
      setTyping(false);
      const pool = promptsData.replies;
      const text = pool.length
        ? pool[Math.floor(Math.random() * pool.length)]
        : "That deserves a longer reply — tell me more.";
      sendMessage(convoId, text);
    }, delay);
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

  const starters = profile.prompts.map(
    (p) => `About "${p.q}" — ${p.a.split(".")[0]}… really?`,
  );

  return (
    <AppShell>
      <div className="mx-auto flex h-[calc(100vh-100px)] max-w-[480px] flex-col md:h-screen">
        {/* Header */}
        <header className="flex items-center gap-3 border-b border-line-200 bg-white px-4 py-3 dark:border-night-700 dark:bg-night-900">
          <button
            onClick={() => nav("/app/matches")}
            aria-label="Back to matches"
            className="rounded-full p-2 hover:bg-oxblood-100 dark:hover:bg-night-800"
          >
            <ChevronLeft size={20} strokeWidth={1.75} />
          </button>
          <Avatar src={profile.photos[0]} alt={profile.name} size={40} />
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1 truncate font-semibold text-ink-900 dark:text-night-text">
              {profile.name} {profile.verified && <VerifiedBadge size={15} />}
            </p>
            <p className="text-xs text-ink-500 dark:text-night-muted">
              {typing ? "typing…" : profile.lastActive}
            </p>
          </div>
          <button
            onClick={() => setMenuOpen(true)}
            aria-label="Conversation menu"
            className="rounded-full p-2 hover:bg-oxblood-100 dark:hover:bg-night-800"
          >
            <MoreVertical size={20} strokeWidth={1.75} />
          </button>
        </header>

        {/* Messages */}
        <div
          className="flex-1 space-y-2 overflow-y-auto px-4 py-4"
          role="log"
          aria-label={`Chat with ${profile.name}`}
        >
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
                    ? "rounded-br-md bg-saffron-100 text-ink-900"
                    : "rounded-bl-md bg-oxblood-100 text-ink-900 dark:bg-night-800 dark:text-night-text"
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
          {typing && (
            <div className="flex justify-start">
              <div className="flex gap-1 rounded-[18px] rounded-bl-md bg-oxblood-100 px-4 py-3 dark:bg-night-800">
                {[0, 1, 2].map((d) => (
                  <motion.span
                    key={d}
                    className="h-1.5 w-1.5 rounded-full bg-ink-500"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{
                      repeat: Infinity,
                      duration: 1,
                      delay: d * 0.2,
                    }}
                  />
                ))}
              </div>
            </div>
          )}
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
        <footer className="flex items-center gap-2 border-t border-line-200 bg-white px-4 py-3 dark:border-night-700 dark:bg-night-900 safe-bottom">
          <button
            onClick={() =>
              showToast("Photo sending is a demo — imagine something nice")
            }
            aria-label="Send a photo"
            className="rounded-full p-2.5 text-ink-500 hover:bg-oxblood-100 dark:hover:bg-night-800"
          >
            <ImagePlus size={20} strokeWidth={1.75} />
          </button>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder="Message…"
            aria-label="Message"
            className="h-11 flex-1 rounded-[14px] border border-line-200 bg-white px-4 text-base dark:border-night-700 dark:bg-night-800 dark:text-night-text"
          />
          <button
            onClick={send}
            aria-label="Send message"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-saffron-500 text-ink-900 transition-transform active:scale-95 hover:bg-saffron-700 hover:text-white"
          >
            <SendHorizontal size={18} strokeWidth={1.75} />
          </button>
        </footer>
      </div>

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
              onClick={() => {
                if (confirm === "unmatch") {
                  unmatch(convoId);
                  nav("/app/matches");
                }
                showToast(
                  confirm === "report"
                    ? "Report sent. Thank you."
                    : confirm === "block"
                      ? "Blocked."
                      : "Unmatched.",
                );
                setConfirm(null);
              }}
            >
              {confirm === "report"
                ? "Send report"
                : confirm === "block"
                  ? "Block"
                  : "Unmatch"}
            </Button>
          </>
        }
      >
        <p>
          {confirm === "report" &&
            "Our team reviews every report. Your name stays private."}
          {confirm === "block" &&
            "They will not be able to see your profile or message you."}
          {confirm === "unmatch" &&
            "This removes the match and the whole conversation. It cannot be undone."}
        </p>
      </Modal>
    </AppShell>
  );
}

