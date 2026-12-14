import { motion } from "framer-motion";
import { useMemo } from "react";
import Button from "../ui/Button";
import Avatar from "../ui/Avatar";

// Full-screen "It's a match" moment. Confetti uses only brand colors.
const CONFETTI_COLORS = ["#F2A900", "#4A1420", "#F3E4E4", "#FFF1CC"];

export default function MatchOverlay({ me, them, onSayHello, onKeepBrowsing }) {
  // Deterministic confetti values (stable across renders, no Math.random).
  const confetti = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        id: i,
        x: Math.sin(i * 12.9898) * 160,
        delay: (i % 8) * 0.06,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        size: 6 + (i % 4) * 2,
      })),
    [],
  );

  return (
    <motion.div
      role="alert"
      aria-live="assertive"
      className="fixed inset-0 z-[70] flex flex-col items-center overflow-y-auto bg-oxblood-900/95 p-6 text-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* Brand-colored confetti */}
      {confetti.map((c) => (
        <motion.span
          key={c.id}
          initial={{ y: -40, x: 0, opacity: 1, rotate: 0 }}
          animate={{ y: 420, x: c.x, opacity: 0, rotate: 260 }}
          transition={{ duration: 2.4, delay: c.delay, ease: "easeIn" }}
          className="pointer-events-none absolute top-10 rounded-sm"
          style={{
            backgroundColor: c.color,
            width: c.size,
            height: c.size * 1.6,
          }}
        />
      ))}

      <div className="my-auto flex flex-col items-center">
      <div className="relative mb-6 flex items-center">
        <motion.div
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: -8 }}
          transition={{
            type: "spring",
            stiffness: 260,
            damping: 16,
            delay: 0.1,
          }}
        >
          <Avatar src={me?.photos?.[0]} alt="Your photo" size={110} ring />
        </motion.div>
        <motion.div
          initial={{ scale: 0, rotate: 20 }}
          animate={{ scale: 1, rotate: 8 }}
          transition={{
            type: "spring",
            stiffness: 260,
            damping: 16,
            delay: 0.25,
          }}
          className="-ms-4"
        >
          <Avatar src={them.photos[0]} alt={them.name} size={110} ring />
        </motion.div>
      </div>

      <motion.h1
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.35 }}
        className="font-display text-4xl text-white"
      >
        You matched with {them.name.split(" ")[0]}
      </motion.h1>
      <p className="mt-2 max-w-xs text-sm text-white/70">
        Conversation-first, remember? Say something better than "hey".
      </p>

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-8 flex w-full max-w-xs flex-col gap-3"
      >
        <Button size="lg" onClick={onSayHello}>
          Say hello
        </Button>
        <Button
          variant="ghost"
          className="text-white hover:bg-white/10"
          onClick={onKeepBrowsing}
        >
          Keep browsing
        </Button>
      </motion.div>
      </div>
    </motion.div>
  );
}

