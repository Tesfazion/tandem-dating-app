import { Link } from "react-router-dom";
import { ChevronLeft, ShieldCheck, MapPin, MessageSquareLock, Handshake } from "lucide-react";
import Logo from "../components/ui/Logo";
import DemoNotice from "../components/ui/DemoNotice";

// Public Safety Center: meeting tips, verification, community guidelines.
const tips = [
  { icon: MessageSquareLock, title: "Protect your personal details", body: "Keep your home address, financial details, and verification codes private. Take time to build trust before sharing personal information." },
  { icon: MapPin, title: "Plan a safer first meeting", body: "Choose a busy public place, arrange your own transport, and tell someone you trust where you are going." },
  { icon: ShieldCheck, title: "Know what verification means", body: "Identity verification is not currently available. Profile information is provided by members and is not proof of identity." },
  { icon: Handshake, title: "Your boundaries matter", body: "You can end a conversation or leave a date at any time. Use report and block controls when you need to stop contact." },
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
      <DemoNotice />
      <div className="mx-auto max-w-120 px-5 pb-16 pt-6">
        <div className="flex items-center justify-between">
          <Link to="/" aria-label="Back to Tandem home" className="min-h-11 min-w-11 rounded-full p-2 hover:bg-oxblood-100 dark:hover:bg-night-800">
            <ChevronLeft className="rtl:rotate-180" size={20} strokeWidth={1.75} />
          </Link>
          <Logo />
          <span className="w-10" />
        </div>

        <h1 className="mt-8 font-display text-4xl text-oxblood-700 dark:text-night-text">
          Safety Center
        </h1>
        <p className="mt-2 max-w-md text-ink-500 dark:text-night-muted">
            These safety tips can help you plan with care. Tandem does not provide emergency response or identity verification.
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
            Reports are sent to Tandem's service; review and response depend on service operations. If you are in immediate danger, contact local emergency services.
          </p>
        </div>
        <nav aria-label="Policies and support" className="mt-8 flex flex-wrap gap-x-5 gap-y-3 text-sm text-oxblood-700 underline-offset-4 dark:text-saffron-500">
          <Link className="hover:underline" to="/policies/privacy">Privacy overview</Link>
          <Link className="hover:underline" to="/policies/terms">Terms</Link>
          <Link className="hover:underline" to="/policies/contact">Contact</Link>
          <Link className="hover:underline" to="/policies/guidelines">Community guidelines</Link>
        </nav>
      </div>
    </div>
  );
}

