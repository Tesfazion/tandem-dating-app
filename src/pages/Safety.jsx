import { Link } from "react-router-dom";
import { ChevronLeft, ShieldCheck, MapPin, MessageSquareLock, Handshake } from "lucide-react";
import Logo from "../components/ui/Logo";

// Public Safety Center: meeting tips, verification, community guidelines.
const tips = [
  { icon: MessageSquareLock, title: "Keep it in Tandem at first", body: "Stay on the app until you've had a video call. Scammers push to move to other apps quickly." },
  { icon: MapPin, title: "Meet in public, tell a friend", body: "First dates in busy places. Share your plan with someone you trust and check in after." },
  { icon: ShieldCheck, title: "Verification is real", body: "The plum check means the person completed a liveness check — a short selfie video matched to their photos." },
  { icon: Handshake, title: "You never owe anyone anything", body: "Unmatch or report without explaining. Nobody is entitled to your time." },
];

const guidelines = [
  "Be 21 or older — no exceptions.",
  "Be honest in photos and prompts.",
  "No harassment, hate speech, or unsolicited explicit content.",
  "No solicitation, scams, or promoting other services.",
  "Respect pronouns and identities.",
];

export default function Safety() {
  return (
    <div className="min-h-screen bg-cream-50 dark:bg-night-950">
      <div className="mx-auto max-w-120 px-5 pb-16 pt-6">
        <div className="flex items-center justify-between">
          <Link to="/app/settings" aria-label="Back to settings" className="rounded-full p-2 hover:bg-oxblood-100 dark:hover:bg-night-800">
            <ChevronLeft size={20} strokeWidth={1.75} />
          </Link>
          <Logo />
          <span className="w-10" />
        </div>

        <h1 className="mt-8 font-display text-4xl text-oxblood-700 dark:text-night-text">
          Safety Center
        </h1>
        <p className="mt-2 max-w-md text-ink-500 dark:text-night-muted">
          Dating across continents should be exciting, not risky. Here's how we
          protect you — and how to protect yourself.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {tips.map((t) => (
            <div key={t.title} className="rounded-[20px] border border-line-200 bg-white p-5 dark:border-night-700 dark:bg-night-900">
              <t.icon size={22} strokeWidth={1.75} className="text-saffron-700 dark:text-saffron-500" />
              <h2 className="mt-3 font-display text-lg text-oxblood-700 dark:text-night-text">{t.title}</h2>
              <p className="mt-1 text-sm text-ink-500 dark:text-night-muted">{t.body}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 rounded-[20px] bg-oxblood-700 p-6 text-white">
          <h2 className="font-display text-2xl">Community guidelines</h2>
          <ul className="mt-3 space-y-2 text-sm text-white/85">
            {guidelines.map((g) => (
              <li key={g} className="flex gap-2">
                <span className="text-saffron-500">•</span> {g}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-white/70">
            Report anyone breaking these from any profile or chat menu. Our team
            reviews every report.
          </p>
        </div>
      </div>
    </div>
  );
}

