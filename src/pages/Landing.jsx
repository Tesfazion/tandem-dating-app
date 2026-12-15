import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowDown, ArrowRight, ArrowUpRight, CheckCircle2, ChevronDown, Heart, LockKeyhole, Menu, MessageCircle, MoveUpRight, ShieldCheck, Sparkles, X } from 'lucide-react'
import Logo from '../components/ui/Logo'
import Button from '../components/ui/Button'
import profiles from '../data/profiles.json'
import cities from '../data/cities.json'
import faq from '../data/faq.json'
import { useAuth } from '../context/AuthContext'
import DemoNotice from '../components/ui/DemoNotice'
import { supabaseConfigured } from '../lib/supabase'

const heroPhoto = 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1800&q=88&auto=format&fit=crop'
const photos = [
  'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=720&q=85&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=720&q=85&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=720&q=85&auto=format&fit=crop',
]

export default function Landing() {
  const nav = useNavigate()
  const { user } = useAuth()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  const join = () => nav(user?.onboarded ? '/app/discover' : user ? '/onboarding' : '/auth?mode=signup')
  const logIn = () => nav(user?.onboarded ? '/app/discover' : user ? '/onboarding' : '/auth?mode=login')

  return (
    <main className="overflow-hidden bg-[#fbf8f3] text-[#241b20] selection:bg-[#f3aa91] selection:text-[#32151f]">
      <header className={`safe-top fixed inset-x-0 top-0 z-50 transition-all duration-300 ${scrolled ? 'border-b border-[#e9ded6] bg-[#fbf8f3]/95 shadow-sm backdrop-blur-xl' : 'bg-transparent'}`}>
        <div className="mx-auto flex h-[76px] max-w-[1320px] items-center justify-between px-5 md:px-10">
          <a href="#top" aria-label="Tandem home"><Logo dark={!scrolled} /></a>
          <nav className="hidden items-center gap-8 text-[13px] font-semibold text-[#46363b] lg:flex" aria-label="Main navigation">
            <a className="transition hover:text-[#a5483b]" href="#difference">Why Tandem</a>
            <a className="transition hover:text-[#a5483b]" href="#how">How it works</a>
            <a className="transition hover:text-[#a5483b]" href="#safety">Your safety</a>
            <a className="transition hover:text-[#a5483b]" href="#faq">FAQs</a>
          </nav>
          <div className="hidden items-center gap-3 lg:flex">
            <button onClick={logIn} className="rounded-full px-4 py-2.5 text-sm font-semibold text-[#46363b] transition hover:bg-white/70">Log in</button>
            <Button onClick={join} className="!bg-[#4a1420] !px-6 !text-white hover:!bg-[#321019]">Join Tandem <ArrowRight size={15} /></Button>
          </div>
          <button aria-label={menuOpen ? 'Close menu' : 'Open menu'} onClick={() => setMenuOpen(!menuOpen)} className="grid h-11 w-11 place-items-center rounded-full bg-white/80 text-[#4a1420] lg:hidden">{menuOpen ? <X size={20} /> : <Menu size={20} />}</button>
        </div>
        {menuOpen && <nav className="border-t border-[#e9ded6] bg-[#fbf8f3] px-6 py-4 shadow-lg lg:hidden">
          {['Why Tandem|#difference', 'How it works|#how', 'Your safety|#safety', 'FAQs|#faq'].map((item) => { const [label, href] = item.split('|'); return <a key={href} onClick={() => setMenuOpen(false)} href={href} className="block border-b border-[#ece3dd] py-3 text-sm font-semibold">{label}</a> })}
          <button onClick={join} className="mt-4 min-h-11 w-full rounded-full bg-[#4a1420] py-3 text-sm font-bold text-white">Join Tandem <ArrowRight className="ms-2 inline rtl:rotate-180" size={15} /></button>
          <button onClick={logIn} className="mt-2 min-h-11 w-full rounded-full border border-[#4a1420]/20 py-3 text-sm font-semibold text-[#4a1420]">Already have an account? Log in</button>
        </nav>}
      </header>

      <section id="top" className="relative min-h-[760px] h-[min(920px,100svh)] bg-[#29141a]">
        <img src={heroPhoto} alt="Friends sharing a relaxed evening together" fetchPriority="high" decoding="async" className="absolute inset-0 h-full w-full object-cover object-[58%_center] sm:object-center" />
        <div className="hero-scrim absolute inset-0" />
        <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(32,15,21,.32),transparent_42%)]" />
        <DemoNotice className="absolute left-4 right-4 top-[84px] z-20 mx-auto max-w-[1240px] rounded-xl border-x md:left-10 md:right-10" />
        <div className="relative mx-auto flex h-full max-w-[1320px] items-center px-6 pb-12 pt-28 md:px-10">
          <div className="max-w-[670px] text-white">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-[11px] font-semibold uppercase tracking-[.12em] backdrop-blur-md"><Sparkles size={14} className="text-[#ffc3a6]" /> {supabaseConfigured ? 'Connected preview · fictional sample profiles' : 'Local preview · fictional profiles'}</div>
            <h1 className="font-display text-[clamp(3.7rem,8vw,7.4rem)] leading-[.93] tracking-[-.045em]">A good story<br />starts <span className="italic text-[#ffc3a6]">with a question.</span></h1>
            <p className="mt-7 max-w-[465px] text-base leading-7 text-white/85 md:text-lg">Meet people through the things you say, the life you want, and the little details that make you, you.</p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button size="lg" onClick={join} className="!h-14 !bg-[#f4ad91] !px-7 !text-[#32151f] hover:!bg-[#ffd0b9]">Find your Tandem <ArrowRight size={17} /></Button>
              <a href="#difference" className="inline-flex h-14 items-center justify-center gap-2 px-4 text-sm font-semibold text-white transition hover:text-[#ffc3a6]">See what makes us different <ArrowDown size={15} /></a>
            </div>
            <div className="mt-12 flex items-center gap-3">
              <div className="flex -space-x-3">{photos.map((photo, i) => <img key={photo} src={photo} alt="Illustrative profile photo" loading="lazy" decoding="async" className="h-10 w-10 rounded-full border-2 border-[#563941] object-cover" style={{ zIndex: 3 - i }} />)}</div>
              <p className="text-xs leading-5 text-white/80"><span className="font-bold text-white">Made for meaningful connection</span><br />A calmer way to meet, wherever you are.</p>
            </div>
          </div>
        </div>
        <a href="#difference" className="absolute bottom-8 end-8 hidden items-center gap-3 text-[10px] font-semibold uppercase tracking-[.2em] text-white/70 md:flex">Scroll to explore <span className="grid h-9 w-9 place-items-center rounded-full border border-white/40"><ArrowDown size={14} /></span></a>
      </section>

      <section id="difference" className="mx-auto grid max-w-[1320px] gap-12 px-6 py-24 md:grid-cols-[.85fr_1.15fr] md:items-center md:px-10 md:py-32">
        <div>
          <p className="mb-5 text-[11px] font-bold uppercase tracking-[.2em] text-[#a5483b]">Dating, with a little more depth</p>
          <h2 className="font-display text-5xl leading-[1.04] tracking-[-.035em] text-[#4a1420] md:text-7xl">Skip the pitch.<br /><span className="italic">Find your people.</span></h2>
          <p className="mt-6 max-w-lg text-[15px] leading-7 text-[#71666a]">A profile should feel like a window into someone’s world. On Tandem, thoughtful prompts give you something real to notice—and a natural way to say hello.</p>
          <a href="#how" className="mt-8 inline-flex items-center gap-2 text-sm font-bold text-[#4a1420] hover:text-[#a5483b]">Get to know the flow <ArrowUpRight size={16} /></a>
          <div className="mt-12 grid grid-cols-2 gap-5 border-t border-[#e8ddd5] pt-6">
            <div><p className="font-display text-3xl text-[#4a1420]">Your pace</p><p className="mt-1 text-xs leading-5 text-[#71666a]">Set the intention. Take your time.</p></div>
            <div><p className="font-display text-3xl text-[#4a1420]">Your voice</p><p className="mt-1 text-xs leading-5 text-[#71666a]">Show more than a first impression.</p></div>
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-[620px]">
          <div className="absolute -end-3 -top-3 h-40 w-40 rounded-full bg-[#f4d7c4] blur-2xl" />
          <article className="relative overflow-hidden rounded-[28px] bg-white p-4 shadow-[0_28px_80px_rgba(74,20,32,.12)] md:p-6">
            <div className="relative h-[390px] overflow-hidden rounded-[20px] md:h-[480px]">
              <img src={profiles[0].photos[0]} alt="Abeba, a fictional Tandem member" loading="lazy" decoding="async" className="h-full w-full object-cover object-[center_35%] md:object-center" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1d1114]/85 via-transparent to-transparent" />
              <div className="absolute start-5 top-5 rounded-full border border-white/30 bg-black/20 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur">A little more to discover</div>
              <div className="absolute inset-x-5 bottom-5 text-white">
                <div className="flex items-end justify-between"><div><p className="font-display text-4xl">Abeba, 27 <span className="text-xl">✳</span></p><p className="mt-1 text-sm text-white/80">Architect · Addis Ababa</p></div><span className="rounded-full border border-white/40 px-3 py-1 text-[11px]">Coffee · Hiking</span></div>
              </div>
            </div>
            <div className="relative -mt-2 mx-4 rounded-2xl border border-[#eadfd8] bg-[#fffdf9] p-5 shadow-lg md:mx-10">
              <p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#a5483b]">Her small hill to die on</p>
              <p className="mt-2 font-display text-xl leading-snug text-[#4a1420] md:text-2xl">“Tea before coffee. Coffee before people.”</p>
              <button onClick={join} className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#4a1420] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#321019]">Ask about this <MessageCircle size={14} /></button>
            </div>
            <div className="flex items-center justify-between px-2 pb-1 pt-5 text-[11px] text-[#71666a]"><span>Like a detail. Start a conversation.</span><Heart size={17} className="text-[#b64f49]" /></div>
          </article>
          <div className="absolute -bottom-7 -start-4 hidden rounded-2xl border border-[#efe2d8] bg-white px-5 py-4 shadow-xl sm:block md:-start-9"><div className="flex items-center gap-2 text-xs font-bold text-[#4a1420]"><Sparkles size={15} className="text-[#c16d50]" /> Shared spark found</div><p className="mt-1 text-[11px] text-[#71666a]">Both of you: long Sunday walks</p></div>
        </div>
      </section>

      <section className="bg-[#f0e9e1] px-6 py-20 md:px-10 md:py-24">
        <div className="mx-auto max-w-[1320px]">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end"><div><p className="mb-4 text-[11px] font-bold uppercase tracking-[.2em] text-[#a5483b]">A better first hello</p><h2 className="font-display text-4xl leading-tight text-[#4a1420] md:text-6xl">Chemistry has more than one language.</h2></div><p className="max-w-sm text-sm leading-6 text-[#71666a]">Photos are part of the picture. Shared curiosity is where the conversation begins.</p></div>
          <div id="how" className="mt-12 grid gap-4 md:grid-cols-3">
            {[
              { n: '01', title: 'Show your whole self', desc: 'Add the photos, interests, and honest answers that feel like you.', icon: <Sparkles size={20} /> },
              { n: '02', title: 'Notice what you share', desc: 'Explore profiles at your pace. Like a prompt and tell them what caught your eye.', icon: <Heart size={20} /> },
              { n: '03', title: 'Let a conversation grow', desc: 'Turn a shared detail into a thoughtful hello, then see where it takes you.', icon: <MessageCircle size={20} /> },
            ].map((item) => <article key={item.n} className="group rounded-[22px] border border-[#e4d8cf] bg-[#fbf8f3] p-7 transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_45px_rgba(74,20,32,.08)] md:p-8"><div className="flex items-center justify-between"><span className="text-xs font-bold tracking-[.18em] text-[#a5483b]">{item.n}</span><span className="grid h-11 w-11 place-items-center rounded-full bg-[#f0e0d4] text-[#4a1420] transition group-hover:bg-[#4a1420] group-hover:text-white">{item.icon}</span></div><h3 className="mt-9 font-display text-2xl text-[#4a1420]">{item.title}</h3><p className="mt-3 text-sm leading-6 text-[#71666a]">{item.desc}</p></article>)}
          </div>
        </div>
      </section>

      <section aria-labelledby="moments-title" className="mx-auto max-w-[1320px] px-6 py-20 md:px-10 md:py-28">
        <div className="mb-9 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-3 text-[11px] font-bold uppercase tracking-[.2em] text-[#a5483b]">The little things stay with you</p>
            <h2 id="moments-title" className="max-w-2xl font-display text-4xl leading-tight text-[#4a1420] md:text-6xl">Good stories begin out in the world.</h2>
          </div>
          <p className="max-w-sm text-xs leading-5 text-[#71666a]">Illustrative stock photography. People and profiles in this preview are fictional.</p>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3">
          {[
            { src: 'https://images.unsplash.com/photo-1529333166437-7750a6dd5a70?w=1000&q=85&auto=format&fit=crop', alt: 'Friends laughing together outside', label: 'The easy kind of laughter' },
            { src: 'https://images.unsplash.com/photo-1528605248644-14dd04022da1?w=900&q=85&auto=format&fit=crop', alt: 'Friends sharing a meal around a table', label: 'One more story over dinner' },
            { src: 'https://images.unsplash.com/photo-1511988617509-a57c8a288659?w=900&q=85&auto=format&fit=crop', alt: 'A group of friends making a day of it together', label: 'A day worth remembering' },
          ].map((photo, index) => (
            <figure key={photo.src} className={`group relative aspect-[4/5] overflow-hidden rounded-[22px] bg-[#e8ddd5] shadow-[0_16px_40px_rgba(74,20,32,.08)] ${index === 0 ? 'col-span-2 aspect-[16/10] md:col-span-1 md:aspect-[4/5]' : ''}`}>
              <img src={photo.src} alt={photo.alt} loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1d1114]/75 via-transparent to-transparent" />
              <figcaption className="absolute inset-x-4 bottom-4 font-display text-lg leading-snug text-white sm:inset-x-5 sm:bottom-5 sm:text-xl">{photo.label}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1320px] px-6 py-24 md:px-10 md:py-32">
        <div className="grid gap-10 md:grid-cols-[.8fr_1.2fr] md:items-center">
          <div><p className="mb-4 text-[11px] font-bold uppercase tracking-[.2em] text-[#a5483b]">From “hi” to “tell me more”</p><h2 className="font-display text-5xl leading-[1.04] text-[#4a1420] md:text-6xl">The best opener is already there.</h2><p className="mt-5 max-w-md text-sm leading-7 text-[#71666a]">A note about someone’s answer gives them a real place to start. No pickup lines required—just a little curiosity.</p><Button onClick={join} className="mt-7 !bg-[#4a1420] !text-white hover:!bg-[#321019]">Start with a prompt <ArrowRight size={15} /></Button></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-[24px] bg-[#4a1420] p-7 text-white sm:mt-12"><p className="text-[10px] font-bold uppercase tracking-[.17em] text-[#f3b49e]">Her answer</p><p className="mt-5 font-display text-2xl leading-snug">“My ideal Sunday: slow injera breakfast, a walk up Entoto, then a very serious nap.”</p><p className="mt-5 text-xs text-white/60">Abeba · Addis Ababa</p></div>
            <div className="rounded-[24px] border border-[#e8ddd5] bg-white p-7 shadow-[0_14px_45px_rgba(74,20,32,.06)]"><div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.17em] text-[#a5483b]"><MessageCircle size={14} /> A thoughtful hello</div><p className="mt-6 text-sm leading-6 text-[#4d4145]">“I’m taking notes on this Sunday plan. Where’s your favorite spot for injera?”</p><div className="mt-8 flex items-center gap-2 border-t border-[#eee5df] pt-4 text-[11px] text-[#71666a]"><CheckCircle2 size={15} className="text-[#4d896b]" /> Specific, warm, easy to answer</div></div>
          </div>
        </div>
      </section>

      <section id="safety" className="bg-[#32151f] px-6 py-20 text-white md:px-10 md:py-24">
        <div className="mx-auto grid max-w-[1320px] gap-12 md:grid-cols-[.9fr_1.1fr] md:items-center">
          <div><div className="mb-5 grid h-12 w-12 place-items-center rounded-full bg-white/10 text-[#f3b49e]"><ShieldCheck size={23} /></div><p className="text-[11px] font-bold uppercase tracking-[.2em] text-[#f3b49e]">Connection should feel good</p><h2 className="mt-4 font-display text-5xl leading-[1.05] md:text-6xl">A little more care, at every step.</h2><p className="mt-5 max-w-md text-sm leading-7 text-white/70">Meet with confidence. Keep control over your experience, your boundaries, and what you choose to share.</p><a href="/safety" className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-[#ffd0b9] hover:text-white">Visit the Safety Center <ArrowUpRight size={15} /></a></div>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { icon: <CheckCircle2 size={18} />, title: 'Verification is a concept', body: 'This preview has no live identity checks.' },
              { icon: <LockKeyhole size={18} />, title: 'Location stays opt-in', body: 'Connected location sharing is being prepared for matched chats. It will require consent, expire automatically, and never run in the background.' },
              { icon: <ShieldCheck size={18} />, title: 'Your boundaries matter', body: supabaseConfigured ? 'Connected block and report actions are available, but reports do not yet have a staffed review team.' : 'Report and block controls in local preview do not contact a real moderation team.' },
              { icon: <Heart size={18} />, title: 'Meet at your pace', body: 'You decide when and how to take things further.' },
            ].map((item) => <div key={item.title} className="rounded-2xl border border-white/15 bg-white/[.05] p-5"><div className="text-[#f3b49e]">{item.icon}</div><h3 className="mt-4 text-sm font-bold">{item.title}</h3><p className="mt-1.5 text-xs leading-5 text-white/65">{item.body}</p></div>)}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1320px] px-6 py-24 md:px-10 md:py-28">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end"><div><p className="mb-4 text-[11px] font-bold uppercase tracking-[.2em] text-[#a5483b]">A world of good stories</p><h2 className="font-display text-5xl text-[#4a1420] md:text-6xl">Find your kind of city.</h2></div><p className="max-w-sm text-sm leading-6 text-[#71666a]">Illustrative locations for a future community. Availability and member counts are not live.</p></div>
        <div className="mt-10 grid grid-cols-2 gap-x-6 md:grid-cols-4">{cities.slice(0, 8).map((city) => <div key={city.name} className="border-t border-[#e8ddd5] py-5"><div className="flex items-center justify-between"><div><p className="font-display text-2xl text-[#4a1420]">{city.name}</p><p className="mt-1 text-xs text-[#8a7a7d]">{city.country}</p></div><MoveUpRight size={16} className="text-[#a5483b]" /></div></div>)}</div>
        <p className="mt-1 text-[10px] text-[#97888a]">Illustrative community locations for this concept.</p>
      </section>

      <section className="px-6 pb-24 md:px-10 md:pb-32">
        <div className="relative mx-auto max-w-[1320px] overflow-hidden rounded-[30px] bg-[#4a1420] px-7 py-14 text-center text-white md:px-16 md:py-20">
          <div className="absolute -start-12 -top-32 h-80 w-80 rounded-full bg-[#b85b4e]/30 blur-3xl" /><div className="absolute -bottom-40 -end-12 h-96 w-96 rounded-full bg-[#e5a482]/20 blur-3xl" />
          <div className="relative"><p className="text-[11px] font-bold uppercase tracking-[.2em] text-[#ffd0b9]">Your next good conversation</p><h2 className="mx-auto mt-5 max-w-3xl font-display text-5xl leading-[1.03] md:text-7xl">There’s more to you than a swipe.</h2><p className="mx-auto mt-5 max-w-lg text-sm leading-6 text-white/75">Make a profile that sounds like you. Meet people who want to know more.</p><Button onClick={join} size="lg" className="mt-8 !h-14 !bg-[#f4ad91] !px-7 !text-[#32151f] hover:!bg-[#ffd0b9]">Join Tandem <ArrowRight size={16} /></Button><p className="mt-4 text-[10px] text-white/55">A dating concept for adults 21+. Explore at your own pace.</p></div>
        </div>
      </section>

      <section id="faq" className="mx-auto max-w-[900px] px-6 pb-24 md:px-10 md:pb-28">
        <p className="mb-4 text-center text-[11px] font-bold uppercase tracking-[.2em] text-[#a5483b]">Good to know</p><h2 className="mb-10 text-center font-display text-5xl text-[#4a1420]">A few first questions.</h2>
        <div className="divide-y divide-[#e8ddd5] border-y border-[#e8ddd5]">{faq.map((item) => <details key={item.q} className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold text-[#38282e]">{item.q}<ChevronDown size={17} className="shrink-0 text-[#a5483b] transition group-open:rotate-180" /></summary><p className="max-w-2xl pt-3 text-sm leading-6 text-[#71666a]">{item.a}</p></details>)}</div>
      </section>

      <footer className="border-t border-[#e8ddd5] bg-[#f3eee8] px-6 py-10 md:px-10">
        <div className="mx-auto flex max-w-[1320px] flex-col gap-6 sm:flex-row sm:items-center sm:justify-between"><div><Logo /><p className="mt-2 text-[11px] text-[#817377]">Meet someone worth meeting.</p></div><div className="flex flex-wrap gap-x-6 gap-y-3 text-xs font-semibold text-[#5f5055]"><a href="#difference" className="hover:text-[#a5483b]">Our approach</a><a href="/safety" className="hover:text-[#a5483b]">Safety Center</a><a href="/policies/privacy" className="hover:text-[#a5483b]">Privacy</a><a href="/policies/terms" className="hover:text-[#a5483b]">Terms</a><a href="/policies/contact" className="hover:text-[#a5483b]">Contact</a><a href="/policies/guidelines" className="hover:text-[#a5483b]">Guidelines</a><a href="#faq" className="hover:text-[#a5483b]">FAQs</a><button onClick={join} className="hover:text-[#a5483b]">Join Tandem</button></div><p className="text-[10px] leading-5 text-[#8a7a7d]">{supabaseConfigured ? 'Connected service preview · Fictional sample content · Not launch-ready' : 'Local preview · Fictional adult profiles · No real accounts or messages'}</p></div>
      </footer>
    </main>
  )
}
