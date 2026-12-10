<div align="center">

<img src="public/favicon.svg" width="64" alt="Tandem logo" />

# Tandem

**Meet someone worth meeting.**

A conversation-first international dating app — built as a front-end concept.

`React 19` · `Vite` · `Tailwind CSS 4` · `Framer Motion`

</div>

---

> ⚠️ **Front-end concept project with mock data. All profiles are fictional adults (21+).**
> No backend, no database, no real authentication, no real payments, no real messaging.

## Why Tandem exists

Most dating apps make you judge people from one photo. Tandem flips that: profiles are built from photos **and** written prompt cards —

> **"I'll cook you the best shiro of your life, but I will judge how you eat injera."**

— so conversation starts before the first message does. This project is a portfolio-grade exploration of what that product looks and feels like, from the editorial landing page to the simulated chat experience.

## Highlights

| Area | What's inside |
|---|---|
| **Landing** | Editorial hero with floating phone mockups, prompt-card storytelling, safety section, cities strip, member stories, pricing preview, FAQ |
| **Discover** | Swipeable card stack (drag, buttons, or arrow keys), LIKE/PASS labels, per-prompt likes with comments, filter sheet, ~35% match logic, full-screen match moment with brand-colored confetti |
| **Likes** | Who liked you — 2 visible free, the rest blurred behind the Plus upsell |
| **Matches & Chat** | Typing indicator, simulated replies from a 40-message response pool, conversation starters built from *their* prompts, read receipts, report / block / unmatch |
| **Profile** | View as others see it, edit mode with prompt swap, interests (5–8), completeness meter |
| **Onboarding** | 8 steps, progress bar, 21+ age validation, photo upload with local previews + sample photos |
| **Settings** | Dark mode, language, notifications, privacy toggles, blocked list, delete-account confirmation |
| **Tandem Plus** | Free vs Plus comparison, monthly / 3-month / 6-month terms, USD / EUR / ETB selector (fixed mock rates, demo checkout only) |
| **Safety** | Dedicated Safety Center, verified badges, report/block everywhere, city-level location only (never exact) |
| **Polish** | Toasts everywhere (never `alert()`), branded 404, skeleton loading, `prefers-reduced-motion` respected, WCAG-AA contrast, keyboard alternatives for every gesture |

## Design system

Only two brand colors, used with restraint:

| | Color | Role |
|---|---|---|
| 🟣 | **Deep Plum** `#3A1D5C` | Trust & structure — navbar, headings, selected states |
| 🟠 | **Persimmon** `#FF6B3D` | The spark — likes, primary CTAs, notification dots |
| | Warm neutrals | `#FBF7F2` cream, `#E6DFD6` hairlines, `#17121C` ink |

**Typography** — Fraunces (display serif) · Plus Jakarta Sans (UI) · IBM Plex Sans Arabic (RTL)
**Motion** — spring-based, 200–400ms, press-scale 0.96, one permitted gradient (photo readability only)

## Getting started

```bash
# 1. Install
npm install

# 2. Run the dev server
npm run dev        # → http://localhost:5173

# 3. Production build & checks
npm run build      # production bundle
npm run lint       # 0 errors
```

**Try this first:** sign up with any email → complete onboarding → like people in Discover until the match moment fires → open a seeded chat and send a message → toggle dark mode + العربية in Settings.

## Project structure

```
src/
├── assets/            Logo mark, favicon
├── components/
│   ├── ui/            Button · Chip · Input · Toggle · Modal · BottomSheet
│   │                  Toast · Avatar · ProgressBar · Skeleton · Logo · EmptyState
│   ├── layout/        AppShell (mobile tab bar + desktop side nav)
│   ├── discover/      SwipeCard · ProfileSheet · MatchOverlay · FilterSheet
│   └── landing/       PhoneMockup · PromptCard
├── context/           Auth · Profiles (likes/matches/chat) · Theme · Language
├── data/              40 fictional profiles · 30 prompts · 40 replies ·
│                      conversations · plans · cities · stories · faq · constants
├── hooks/             useLocalStorage (try/catch wrapped)
├── i18n/              en.json · ar.json (full RTL support)
├── pages/             Landing · Auth · Onboarding · Discover · Likes · Matches ·
│                      Chat · Profile · EditProfile · Settings · Plus · Safety ·
│                      Notifications
└── utils/             cn · format helpers
scripts/
└── generate-profiles.mjs   One-off mock-data generator
```

## State model

Global state lives in four React contexts, persisted to `localStorage` (wrapped in try/catch):

```
AuthProvider      session (mock, email-only validation)
ProfilesContext   passes · likes · matches · conversations · blocked · Plus status
ThemeContext      light / dark
LanguageContext   en / ar → sets <html dir="rtl" lang="ar">
```

Chat replies are simulated: after each message you send, a typing indicator runs 1–3s, then a natural-sounding reply is pulled from `data/replies.json`.

## Deployment

The production build in `dist/` is a static SPA — deploy to **Vercel** or **Netlify** with zero config. For client-side routing, add a catch-all rewrite to `index.html` (both platforms do this automatically for Vite apps).

---

<div align="center">

Built with React, Tailwind and too much coffee.
*All 42 profiles are fictional. No real people were swiped in the making of this app.*

</div>
