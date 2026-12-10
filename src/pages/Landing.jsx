import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Check,
  ChevronDown,
  Languages,
  Heart,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import Button from "../components/ui/Button";
import Logo, { LogoMark } from "../components/ui/Logo";
import PhoneMockup from "../components/landing/PhoneMockup";
import PromptCard from "../components/landing/PromptCard";
import { useLanguage } from "../context/LanguageContext";
import cities from "../data/cities.json";
import stories from "../data/stories.json";
import faq from "../data/faq.json";
import plans from "../data/plans.json";
import profiles from "../data/profiles.json";

const YEAR = new Date().getFullYear(); // module-level, evaluated once

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.5, ease: "easeOut" },
};

export default function Landing() {
  const nav = useNavigate();
  const { lang, setLang } = useLanguage();
  const hero1 = profiles.find((p) => p.id === "p3") || profiles[0];
  const hero2 = profiles.find((p) => p.id === "p6") || profiles[1];
  const promptProfile = profiles.find((p) => p.id === "p1") || profiles[0];

  return (
    <div className="min-h-screen overflow-x-hidden bg-cream-50">
      {/* ── Sticky navbar ─────────────────────────────── */}
      <header className="sticky top-0 z-40 border-b border-line-200/60 bg-cream-50/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5">
          <Link to="/" aria-label="Tandem home">
            <Logo />
          </Link>
          <nav className="hidden items-center gap-7 text-sm font-medium text-ink-900 md:flex">
            <a href="#how" className="hover:text-persimmon-700">
              How it works
            </a>
            <a href="#safety" className="hover:text-persimmon-700">
              Safety
            </a>
            <a href="#stories" className="hover:text-persimmon-700">
              Stories
            </a>
            <a href="#pricing" className="hover:text-persimmon-700">
              Pricing
            </a>
          </nav>
          <div className="flex items-center gap-1.5">
            {/* Language switch */}
            <button
              onClick={() => setLang(lang === "en" ? "ar" : "en")}
              aria-label="Switch language"
              className="flex h-9 items-center gap-1 rounded-full px-2.5 text-xs font-semibold text-plum-700 hover:bg-plum-100"
            >
              <Languages size={15} strokeWidth={1.75} />
              {lang === "en" ? "AR" : "EN"}
            </button>
            <Link
              to="/auth"
              className="hidden px-3 py-2 text-sm font-semibold text-plum-700 hover:text-persimmon-700 sm:block"
            >
              Log in
            </Link>
            <Button size="sm" onClick={() => nav("/auth")}>
              Join
            </Button>
          </div>
        </div>
      </header>

      {/* ── Hero ──────────────────────────────────────── */}
      <section className="relative mx-auto max-w-6xl px-5 pt-12 md:pt-20">
        {/* Warm flat blob behind phones (decorative, brand color only) */}
        <div
          className="pointer-events-none absolute -top-8 end-[-80px] hidden h-[480px] w-[480px] rounded-full bg-persimmon-100/60 lg:block"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute top-72 start-[-120px] hidden h-72 w-72 rounded-full bg-plum-100/70 lg:block"
          aria-hidden="true"
        />

        <div className="relative grid items-center gap-12 lg:grid-cols-[1.05fr_1fr]">
          <motion.div {...fadeUp}>
            <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-plum-100 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-plum-700">
              <Sparkles size={13} strokeWidth={1.75} /> Because you deserve
              better
            </p>
            <h1 className="max-w-xl font-display text-[44px] font-semibold leading-[1.05] text-ink-900 sm:text-[64px] lg:text-[76px]">
              Meet someone worth{" "}
              <span className="text-persimmon-500">meeting.</span>
            </h1>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-ink-500">
              Tandem matches on prompts, not just photos — so your first message
              is already about something. Real conversation, real people, 21+,
              across eight cities and counting.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" onClick={() => nav("/auth")}>
                Create your profile
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={() =>
                  document
                    .getElementById("how")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
              >
                See how it works
              </Button>
            </div>
            <div className="mt-8 flex items-center gap-6 text-sm text-ink-500">
              <span>
                <strong className="font-display text-xl text-ink-900">
                  15k+
                </strong>
                <br />
                matches weekly
              </span>
              <span>
                <strong className="font-display text-xl text-ink-900">
                  1,456
                </strong>
                <br />
                joined this week
              </span>
              <span>
                <strong className="font-display text-xl text-ink-900">
                  92%
                </strong>
                <br />
                get a reply in 24h
              </span>
            </div>
          </motion.div>

          {/* Overlapping phone mockups */}
          <div className="relative mx-auto flex h-[500px] items-center justify-center lg:h-[560px]">
            <PhoneMockup
              variant="chat"
              profile={hero2}
              className="absolute start-2 top-16 -rotate-6 md:start-8"
              delay={0.4}
            />
            <PhoneMockup
              variant="discover"
              profile={hero1}
              className="relative rotate-3 md:-translate-x-6"
              delay={0}
            />
          </div>
        </div>
      </section>

      {/* ── Not another swipe machine ─────────────────── */}
      <section className="mx-auto mt-24 max-w-6xl px-5">
        <motion.div
          {...fadeUp}
          className="grid items-center gap-10 md:grid-cols-2"
        >
          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=1000&q=80&auto=format&fit=crop"
              alt="Friends laughing together at a café"
              loading="lazy"
              className="h-[420px] w-full rounded-[24px] object-cover"
            />
            {/* Overlapping sample prompt card */}
            <PromptCard
              className="absolute -bottom-8 start-6 end-[-24px] md:-bottom-10 md:start-10 md:end-auto md:w-[380px]"
              question={promptProfile.prompts[0].q}
              answer={promptProfile.prompts[0].a}
            />
          </div>
          <div className="pt-10 md:pt-0">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-persimmon-700">
              Why Tandem
            </p>
            <h2 className="mt-3 font-display text-4xl font-semibold leading-tight text-ink-900 md:text-5xl">
              Not another swipe machine.
            </h2>
            <p className="mt-5 max-w-md text-lg text-ink-500">
              Every profile is built around three written prompts. You react to
              an answer — with a comment — instead of a silent right swipe.
              Conversation starts itself.
            </p>
            <ul className="mt-6 space-y-3 text-[15px] text-ink-900">
              {[
                "Reply to a specific prompt or photo, like Hinge but warmer",
                "Prompts are the profile — wit counts more than filters",
                "Matches happen when the words land, not the angles",
              ].map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <Check
                    size={18}
                    strokeWidth={1.75}
                    className="mt-0.5 shrink-0 text-persimmon-700"
                  />
                  {line}
                </li>
              ))}
            </ul>
          </div>
        </motion.div>
      </section>

      {/* ── How it works ──────────────────────────────── */}
      <section id="how" className="mx-auto mt-32 max-w-6xl px-5">
        <motion.h2
          {...fadeUp}
          className="max-w-lg font-display text-4xl font-semibold text-ink-900 md:text-5xl"
        >
          Three steps. No games.
        </motion.h2>
        <div className="mt-10 grid gap-px overflow-hidden rounded-[24px] border border-line-200 bg-line-200 md:grid-cols-3">
          {[
            {
              n: "01",
              t: "Build your profile",
              d: "Photos, three prompts, a few interests. Ten honest minutes.",
            },
            {
              n: "02",
              t: "Start a real conversation",
              d: "Like an answer with a comment. They reply. It escalates (politely).",
            },
            {
              n: "03",
              t: "Meet in person",
              d: "Coffee, injera, a walk — city-specific first dates happen in week one.",
            },
          ].map((s, i) => (
            <motion.div
              key={s.n}
              {...fadeUp}
              transition={{ ...fadeUp.transition, delay: i * 0.08 }}
              className="bg-white p-8"
            >
              <span className="font-display text-5xl text-persimmon-500">
                {s.n}
              </span>
              <h3 className="mt-4 font-display text-2xl text-plum-700">
                {s.t}
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-500">
                {s.d}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── Safety (plum section) ─────────────────────── */}
      <section id="safety" className="mt-32 bg-plum-700 py-24 text-white">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 md:grid-cols-2">
          <motion.div {...fadeUp}>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-persimmon-500">
              Safety & trust
            </p>
            <h2 className="mt-3 font-display text-4xl font-semibold md:text-5xl">
              Designed to keep you comfortable, first.
            </h2>
            <p className="mt-5 max-w-md text-white/75">
              Real profiles, real verification, and tools that work before you
              need them. Meeting someone new should feel exciting — not risky.
            </p>
            <Link
              to="/safety"
              className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-persimmon-500 px-6 py-3 text-sm font-semibold text-ink-900 transition-colors hover:bg-persimmon-700 hover:text-white"
            >
              Visit the Safety Center{" "}
              <ShieldCheck size={16} strokeWidth={1.75} />
            </Link>
          </motion.div>
          <div className="space-y-4">
            {[
              {
                t: "Photo verification",
                d: "A liveness check earns the plum check badge. No badges, no benefit of the doubt.",
              },
              {
                t: "Report, block, unmatch",
                d: "One tap from any chat. Reports are reviewed by humans and stay confidential.",
              },
              {
                t: "Location privacy",
                d: "We show your city and an approximate distance. Never an exact spot.",
              },
            ].map((s) => (
              <motion.div
                key={s.t}
                {...fadeUp}
                className="rounded-[20px] border border-white/15 bg-white/5 p-5"
              >
                <h3 className="font-display text-xl">{s.t}</h3>
                <p className="mt-1 text-sm text-white/70">{s.d}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Cities strip ──────────────────────────────── */}
      <section className="mx-auto mt-24 max-w-6xl px-5">
        <motion.h2
          {...fadeUp}
          className="font-display text-4xl font-semibold text-ink-900 md:text-5xl"
        >
          Already loud in these cities.
        </motion.h2>
        <div className="mt-8 grid gap-x-10 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
          {cities.map((c, i) => (
            <motion.div
              key={c.name}
              {...fadeUp}
              transition={{ ...fadeUp.transition, delay: i * 0.04 }}
              className="group flex items-baseline justify-between border-b border-line-200 pb-4"
            >
              <span className="font-display text-2xl text-plum-700 transition-colors group-hover:text-persimmon-700">
                {c.name}
              </span>
              <span className="text-sm text-ink-500">
                {(c.members / 1000).toFixed(1)}k members
              </span>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── Stories ───────────────────────────────────── */}
      <section id="stories" className="mx-auto mt-32 max-w-6xl px-5">
        <motion.h2
          {...fadeUp}
          className="max-w-md font-display text-4xl font-semibold text-ink-900 md:text-5xl"
        >
          Stories with a happy third message.
        </motion.h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {stories.map((s, i) => (
            <motion.figure
              key={s.names}
              {...fadeUp}
              transition={{ ...fadeUp.transition, delay: i * 0.08 }}
              className="overflow-hidden rounded-[24px] bg-white card-shadow"
            >
              <img
                src={s.photo}
                alt={s.names}
                className="h-56 w-full bg-plum-100 object-cover"
                onError={(e) => {
                  e.currentTarget.src =
                    "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=600&q=80&auto=format&fit=crop";
                  e.currentTarget.onerror = null;
                }}
              />
              <figcaption className="p-5">
                <blockquote className="font-display text-lg leading-snug text-ink-900">
                  "{s.quote}"
                </blockquote>
                <p className="mt-3 text-xs uppercase tracking-[0.12em] text-ink-500">
                  {s.names} · {s.city}
                </p>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </section>

      {/* ── Pricing ───────────────────────────────────── */}
      <section id="pricing" className="mx-auto mt-32 max-w-6xl px-5">
        <motion.h2
          {...fadeUp}
          className="font-display text-4xl font-semibold text-ink-900 md:text-5xl"
        >
          Free is enough. Plus is nicer.
        </motion.h2>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {[plans.free, { ...plans.plus, id: "plus", highlight: true }].map((p) => (
            <motion.div
              key={p.id}
              {...fadeUp}
              className={`rounded-[24px] border p-8 ${p.highlight ? "border-plum-700 bg-white" : "border-line-200 bg-white"}`}
            >
              <div className="flex items-baseline justify-between">
                <h3 className="font-display text-2xl text-plum-700">
                  {p.name}
                </h3>
                <span className="font-display text-2xl text-ink-900">
                  {p.id === "plus" ? "$14.99/mo" : "$0"}
                </span>
              </div>
              <ul className="mt-5 space-y-2.5 text-[15px] text-ink-500">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5">
                    <Check
                      size={17}
                      strokeWidth={1.75}
                      className={`mt-0.5 shrink-0 ${p.highlight ? "text-persimmon-500" : "text-plum-700"}`}
                    />
                    {f}
                  </li>
                ))}
              </ul>
              <Button
                variant={p.highlight ? "primary" : "secondary"}
                className="mt-7 w-full"
                onClick={() => nav("/auth")}
              >
                {p.highlight ? "Try Tandem Plus" : "Start free"}
              </Button>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── FAQ ───────────────────────────────────────── */}
      <section className="mx-auto mt-32 max-w-3xl px-5">
        <motion.h2
          {...fadeUp}
          className="font-display text-4xl font-semibold text-ink-900 md:text-5xl"
        >
          Questions people actually ask.
        </motion.h2>
        <div className="mt-8 divide-y divide-line-200 border-y border-line-200">
          {faq.map((f) => (
            <details key={f.q} className="group py-5">
              <summary className="flex cursor-pointer items-center justify-between gap-4 font-medium text-ink-900 [&::-webkit-details-marker]:hidden">
                {f.q}
                <ChevronDown
                  size={18}
                  strokeWidth={1.75}
                  className="shrink-0 text-ink-500 transition-transform group-open:rotate-180"
                />
              </summary>
              <p className="mt-3 text-[15px] text-ink-500">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ── Closing CTA ───────────────────────────────── */}
      <section className="mx-auto mt-32 max-w-6xl px-5">
        <motion.div
          {...fadeUp}
          className="relative overflow-hidden rounded-[28px] bg-persimmon-100 px-8 py-16 text-center md:py-20"
        >
          <LogoMark className="mx-auto h-8" />
          <h2 className="mx-auto mt-6 max-w-2xl font-display text-4xl font-semibold leading-tight text-plum-700 md:text-6xl">
            Your next favorite conversation is waiting.
          </h2>
          <p className="mx-auto mt-4 max-w-md text-ink-500">
            Free to join, built for adults 21+, and definitely not another swipe
            machine.
          </p>
          <Button size="lg" className="mt-8" onClick={() => nav("/auth")}>
            <Heart size={17} strokeWidth={1.75} /> Create your profile
          </Button>
        </motion.div>
      </section>

      {/* ── Footer ────────────────────────────────────── */}
      <footer className="mt-24 bg-plum-900 py-14 text-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <Logo dark />
            <p className="mt-4 max-w-xs text-sm text-white/60">
              Tandem — meet someone worth meeting. Made for the global 21+
              crowd.
            </p>
          </div>
          <nav className="space-y-2.5 text-sm text-white/70">
            <p className="font-semibold uppercase tracking-[0.12em] text-white/90">
              Product
            </p>
            <a href="#how" className="block hover:text-persimmon-500">
              How it works
            </a>
            <a href="#pricing" className="block hover:text-persimmon-500">
              Pricing
            </a>
            <Link to="/safety" className="block hover:text-persimmon-500">
              Safety Center
            </Link>
          </nav>
          <nav className="space-y-2.5 text-sm text-white/70">
            <p className="font-semibold uppercase tracking-[0.12em] text-white/90">
              Company
            </p>
            <a href="#stories" className="block hover:text-persimmon-500">
              Stories
            </a>
            <a href="#safety" className="block hover:text-persimmon-500">
              Guidelines
            </a>
            <Link to="/auth" className="block hover:text-persimmon-500">
              Join Tandem
            </Link>
          </nav>
        </div>
        <div className="mx-auto mt-10 max-w-6xl px-5 text-xs text-white/40">
          © {YEAR} Tandem. Front-end concept project with
          mock data. All profiles are fictional.
        </div>
      </footer>
    </div>
  );
}
