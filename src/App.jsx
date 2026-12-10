import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { Suspense, lazy } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import { LanguageProvider } from './context/LanguageContext'
import { ProfilesProvider } from './context/ProfilesContext'
import { ToastProvider } from './components/ui/Toast'

const Landing = lazy(() => import('./pages/Landing'))
const Auth = lazy(() => import('./pages/Auth'))
const Onboarding = lazy(() => import('./pages/Onboarding'))
const Discover = lazy(() => import('./pages/Discover'))
const Likes = lazy(() => import('./pages/Likes'))
const Matches = lazy(() => import('./pages/Matches'))
const Chat = lazy(() => import('./pages/Chat'))
const Profile = lazy(() => import('./pages/Profile'))
const EditProfile = lazy(() => import('./pages/EditProfile'))
const Settings = lazy(() => import('./pages/Settings'))
const Plus = lazy(() => import('./pages/Plus'))
const Safety = lazy(() => import('./pages/Safety'))
const Notifications = lazy(() => import('./pages/Notifications'))

function AnimatedRoutes() {
  const location = useLocation()
  return (
    <AnimatePresence mode="wait">
      <motion.div key={location.pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-oxblood-700 dark:text-night-muted">Loading…</div>}>
          <Routes location={location}>
            <Route path="/" element={<Landing />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/onboarding" element={<Onboarding />} />
            <Route path="/app/discover" element={<Discover />} />
            <Route path="/app/likes" element={<Likes />} />
            <Route path="/app/matches" element={<Matches />} />
            <Route path="/app/chat/:id" element={<Chat />} />
            <Route path="/app/profile" element={<Profile />} />
            <Route path="/app/edit-profile" element={<EditProfile />} />
            <Route path="/app/settings" element={<Settings />} />
            <Route path="/app/plus" element={<Plus />} />
            <Route path="/app/notifications" element={<Notifications />} />
            <Route path="/safety" element={<Safety />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </motion.div>
    </AnimatePresence>
  )
}

// Branded 404
function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-cream-50 p-6 text-center dark:bg-night-950">
      <p className="font-display text-8xl text-saffron-500">404</p>
      <h1 className="font-display text-2xl text-oxblood-700 dark:text-night-text">This page stepped out for coffee.</h1>
      <p className="text-ink-500 dark:text-night-muted">Nothing here — but plenty of people are waiting on Discover.</p>
      <a href="/" className="mt-2 inline-flex h-11 items-center rounded-full bg-saffron-500 px-6 text-sm font-semibold text-ink-900 hover:bg-saffron-700 hover:text-white">
        Back home
      </a>
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <ToastProvider>
          <AuthProvider>
            <ProfilesProvider>
              <BrowserRouter>
                <AnimatedRoutes />
              </BrowserRouter>
            </ProfilesProvider>
          </AuthProvider>
        </ToastProvider>
      </LanguageProvider>
    </ThemeProvider>
  )
}

