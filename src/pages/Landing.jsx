import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../components/ui/Button'
import Logo from '../components/ui/Logo'

const imgFilter = 'saturate(0.8) sepia(0.12) brightness(1.02)'

export default function Landing() {
  const nav = useNavigate()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className="min-h-screen bg-cream-50">
      {/* Transparent navbar over hero */}
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all ${scrolled ? 'bg-oxblood-900 shadow-lg' : 'bg-transparent'}`}>
        <div className="px-6 py-4 flex justify-between items-center max-w-[1200px] mx-auto">
          <Logo dark={!scrolled} />
          <nav className="hidden md:flex gap-6 items-center">
            <a href="#prompts" className={`hover:opacity-80 ${scrolled ? 'text-white' : 'text-white'}`}>Prompts</a>
            <a href="#how" className={`hover:opacity-80 ${scrolled ? 'text-white' : 'text-white'}`}>How it works</a>
            <a href="#people" className={`hover:opacity-80 ${scrolled ? 'text-white' : 'text-white'}`}>People</a>
            <a href="#cities" className={`hover:opacity-80 ${scrolled ? 'text-white' : 'text-white'}`}>Cities</a>
            <Button variant="ghost" onClick={() => nav('/auth')} className={scrolled ? 'text-white' : 'text-white'}>Log in</Button>
            <Button onClick={() => nav('/auth')}>Join</Button>
          </nav>
        </div>
      </header>

      {/* Hero: full-screen image with headline on it */}
      <section className="relative h-screen w-full overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=1600&q=80&auto=format&fit=crop"
          alt="Two adults in a warm candid moment on a rooftop at golden hour"
          className="absolute inset-0 w-full h-full object-cover"
          style={{ filter: imgFilter }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-oxblood-900/70 via-transparent to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-8 md:p-16 max-w-[1200px] mx-auto">
          <h1 className="font-display text-6xl md:text-9xl text-white leading-[0.95] max-w-3xl">
            Start with something worth saying.
          </h1>
          <p className="mt-4 text-lg text-white opacity-90 max-w-md">
            Your first message is already about something.
          </p>
          <div className="mt-6">
            <Button size="lg" onClick={() => nav('/auth')}>Create your profile</Button>
          </div>
        </div>
      </section>

      {/* Prompts as the product */}
      <section id="prompts" className="max-w-[1200px] mx-auto px-6 py-24">
        <div className="max-w-2xl mb-12">
          <h2 className="font-display text-5xl md:text-7xl text-oxblood-700 leading-[1.0]">Real prompts. Real people.</h2>
        </div>
        <div className="space-y-16">
          <blockquote className="max-w-xl">
            <p className="font-display text-3xl md:text-5xl text-oxblood-700 leading-[1.1]">"The hill I will die on is tea before coffee. Coffee before people."</p>
            <footer className="mt-4 text-ink-500 text-sm">Sara, 27, Addis Ababa</footer>
          </blockquote>
          <blockquote className="max-w-xl ml-auto">
            <p className="font-display text-3xl md:text-5xl text-oxblood-700 leading-[1.1]">"My ideal Sunday is injera, a long walk through Piassa, and a nap I didn't plan."</p>
            <footer className="mt-4 text-ink-500 text-sm">Abeba, 27, Addis Ababa</footer>
          </blockquote>
          <blockquote className="max-w-xl">
            <p className="font-display text-3xl md:text-5xl text-oxblood-700 leading-[1.1]">"I'm weirdly good at guessing movie endings in the first ten minutes."</p>
            <footer className="mt-4 text-ink-500 text-sm">Kaleb, 31, Addis Ababa</footer>
          </blockquote>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="max-w-[1200px] mx-auto px-6 py-24">
        <h2 className="font-display text-5xl md:text-7xl text-oxblood-700 leading-[1.0] mb-12">How it works</h2>
        <div className="border-t border-line-200">
          {[
            { n: '1', title: 'Build your profile', desc: 'Add photos and answer three prompts that show who you are.' },
            { n: '2', title: 'Start a real conversation', desc: 'Match on prompts, not just looks. Your first message is already about something.' },
            { n: '3', title: 'Meet in person', desc: 'When it feels right, take it offline.' },
          ].map((s) => (
            <div key={s.title} className="border-b border-line-200 py-8 grid md:grid-cols-3 gap-4">
              <div className="font-display text-6xl text-oxblood-700">{s.n}</div>
              <div className="md:col-span-2">
                <div className="font-medium text-ink-900 text-xl mb-2">{s.title}</div>
                <p className="text-ink-500">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Real people */}
      <section id="people" className="max-w-[1200px] mx-auto px-6 py-24">
        <h2 className="font-display text-5xl md:text-7xl text-oxblood-700 leading-[1.0] mb-12">Real people</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <img src="https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=400&q=80&auto=format&fit=crop" alt="Sara, 27" className="w-full h-64 object-cover rounded-[20px] col-span-2 row-span-2" style={{ filter: imgFilter }} />
          <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80&auto=format&fit=crop" alt="Kaleb, 31" className="w-full h-32 object-cover rounded-[20px]" style={{ filter: imgFilter }} />
          <img src="https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=400&q=80&auto=format&fit=crop" alt="Zainab, 24" className="w-full h-32 object-cover rounded-[20px]" style={{ filter: imgFilter }} />
          <img src="https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=400&q=80&auto=format&fit=crop" alt="Nadia, 25" className="w-full h-32 object-cover rounded-[20px]" style={{ filter: imgFilter }} />
          <img src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&q=80&auto=format&fit=crop" alt="Priya, 28" className="w-full h-32 object-cover rounded-[20px]" style={{ filter: imgFilter }} />
        </div>
      </section>

      {/* Cities */}
      <section id="cities" className="bg-oxblood-700 text-white py-24 px-6">
        <div className="max-w-[1200px] mx-auto">
          <h2 className="font-display text-5xl md:text-7xl leading-[1.0] mb-12">Cities</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {cities.map(c => (
              <div key={c.name}>
                <div className="font-display text-5xl md:text-7xl leading-none">{c.name}</div>
                <div className="text-sm opacity-70 mt-2">{c.members.toLocaleString()} members</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Safety */}
      <section id="safety" className="bg-cream-50 border-t-2 border-oxblood-700 py-24 px-6">
        <div className="max-w-[1200px] mx-auto">
          <h2 className="font-display text-5xl md:text-7xl text-oxblood-700 leading-[1.0] mb-8">Safety</h2>
          <div className="max-w-2xl space-y-4 text-ink-900 opacity-80 text-lg">
            <p>Verified profiles with a liveness check.</p>
            <p>Report and block anyone, anytime.</p>
            <p>Your exact location is never shown.</p>
          </div>
        </div>
      </section>

      {/* Stories */}
      <section id="stories" className="max-w-[1200px] mx-auto px-6 py-24">
        <h2 className="font-display text-5xl md:text-7xl text-oxblood-700 leading-[1.0] mb-12">Stories</h2>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2">
            <img src="https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=800&q=80&auto=format&fit=crop" alt="Sara and Daniel" className="w-full h-80 object-cover rounded-[20px] mb-4" style={{ filter: imgFilter }} />
            <p className="font-display text-2xl text-oxblood-700">"We matched over a shared love of injera and terrible puns."</p>
            <p className="text-ink-500 mt-2">Sara and Daniel, Addis Ababa</p>
          </div>
          <div className="space-y-6">
            <div>
              <img src="https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400&q=80&auto=format&fit=crop" alt="Amina and James" className="w-full h-40 object-cover rounded-[20px] mb-3" style={{ filter: imgFilter }} />
              <p className="font-display text-lg text-oxblood-700">"I almost passed on his profile."</p>
              <p className="text-ink-500 text-sm mt-1">Amina and James, Nairobi</p>
            </div>
            <div>
              <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80&auto=format&fit=crop" alt="Leyla and Marco" className="w-full h-40 object-cover rounded-[20px] mb-3" style={{ filter: imgFilter }} />
              <p className="font-display text-lg text-oxblood-700">"Different continents, same sense of humor."</p>
              <p className="text-ink-500 text-sm mt-1">Leyla and Marco, Istanbul</p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="max-w-[1200px] mx-auto px-6 py-24">
        <h2 className="font-display text-5xl md:text-7xl text-oxblood-700 leading-[1.0] mb-12">Pricing</h2>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="p-6 border border-line-200 rounded-[20px] bg-white">
            <div className="font-display text-2xl text-ink-900 mb-2">Free</div>
            <p className="text-ink-500 text-sm mb-4">Create a profile, discover people, and chat for free.</p>
            <Button variant="secondary" className="w-full" onClick={() => nav('/auth')}>Get started</Button>
          </div>
          <div className="p-6 border border-oxblood-700 rounded-[20px] bg-oxblood-100">
            <div className="font-display text-2xl text-oxblood-700 mb-2">Tandem Plus</div>
            <p className="text-ink-500 text-sm mb-4">See who likes you, unlimited likes, undo, advanced filters.</p>
            <Button className="w-full" onClick={() => nav('/auth')}>Upgrade</Button>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-[1200px] mx-auto px-6 py-24">
        <h2 className="font-display text-5xl md:text-7xl text-oxblood-700 leading-[1.0] mb-8">FAQ</h2>
        <div className="space-y-3 max-w-2xl">
          {faq.map(f => (
            <details key={f.q} className="border border-line-200 rounded-[14px] p-4 bg-white">
              <summary className="font-medium text-ink-900 cursor-pointer">{f.q}</summary>
              <p className="text-sm text-ink-500 mt-2">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Closing CTA */}
      <section className="relative h-[60vh] w-full overflow-hidden">
        <img src="https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=1600&q=80&auto=format&fit=crop" alt="City at golden hour" className="absolute inset-0 w-full h-full object-cover" style={{ filter: imgFilter }} />
        <div className="absolute inset-0 bg-oxblood-900/60" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <h2 className="font-display text-5xl md:text-7xl text-white leading-[1.0] mb-6">Meet someone worth meeting.</h2>
            <Button size="lg" onClick={() => nav('/auth')}>Create your profile</Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-oxblood-900 text-white py-12 px-6 text-center">
        <div className="font-display text-2xl mb-2">tandem</div>
        <p className="text-sm opacity-70">Front-end concept project with mock data. All profiles are fictional.</p>
      </footer>
    </div>
  )
}
