import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom'
import { Suspense, lazy } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import { LanguageProvider } from './context/LanguageContext'
import { ProfilesProvider } from './context/ProfilesContext'
import { ToastProvider } from './components/ui/Toast'
import { useAuth } from './context/AuthContext'
import ErrorBoundary from './components/ui/ErrorBoundary'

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
const Policies = lazy(() => import('./pages/Policies'))
const ResetPassword = lazy(() => import('./pages/ResetPassword'))
const Moderation = lazy(() => import('./pages/Moderation'))

function AnimatedRoutes() {
  const location = useLocation()
  return (
    <AnimatePresence mode="wait">
      <motion.div key={location.pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-oxblood-700 dark:text-night-muted">Loading…</div>}>
          <Routes location={location}>
            <Route path="/" element={<Landing />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/auth/reset" element={<ResetPassword />} />
            <Route path="/onboarding" element={<AuthenticatedRoute onboarding><Onboarding /></AuthenticatedRoute>} />
            <Route path="/app/discover" element={<AuthenticatedRoute><Discover /></AuthenticatedRoute>} />
            <Route path="/app/likes" element={<AuthenticatedRoute><Likes /></AuthenticatedRoute>} />
            <Route path="/app/matches" element={<AuthenticatedRoute><Matches /></AuthenticatedRoute>} />
            <Route path="/app/chat/:id" element={<AuthenticatedRoute><Chat /></AuthenticatedRoute>} />
            <Route path="/app/profile" element={<AuthenticatedRoute><Profile /></AuthenticatedRoute>} />
            <Route path="/app/edit-profile" element={<AuthenticatedRoute><EditProfile /></AuthenticatedRoute>} />
            <Route path="/app/settings" element={<AuthenticatedRoute><Settings /></AuthenticatedRoute>} />
            <Route path="/app/plus" element={<AuthenticatedRoute><Plus /></AuthenticatedRoute>} />
            <Route path="/app/notifications" element={<AuthenticatedRoute><Notifications /></AuthenticatedRoute>} />
            <Route path="/app/moderation" element={<AuthGate><Moderation /></AuthGate>} />
            <Route path="/safety" element={<Safety />} />
            <Route path="/policies/:page" element={<Policies />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </motion.div>
    </AnimatePresence>
  )
}

function AuthenticatedRoute({ children, onboarding = false }) {
  const { user, sessionReady } = useAuth()
  if (!sessionReady) return <div className="grid min-h-screen place-items-center bg-cream-50 text-sm text-oxblood-700 dark:bg-night-950 dark:text-night-text" role="status">Restoring your session…</div>
  if (!user) return <Navigate to="/auth" replace />
  if (onboarding && user.onboarded) return <Navigate to="/app/discover" replace />
  if (!onboarding && !user.onboarded) return <Navigate to="/onboarding" replace />
  return children
}

function AuthGate({ children }) {
  const { user, sessionReady } = useAuth()
  if (!sessionReady) return <div className="grid min-h-screen place-items-center bg-cream-50 text-sm text-oxblood-700 dark:bg-night-950 dark:text-night-text" role="status">Restoring your session…</div>
  if (!user) return <Navigate to="/auth" replace />
  return children
}

// Branded 404
function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-cream-50 p-6 text-center dark:bg-night-950">
      <p className="font-display text-8xl text-saffron-500">404</p>
      <h1 className="font-display text-2xl text-oxblood-700 dark:text-night-text">This page stepped out for coffee.</h1>
      <p className="text-ink-500 dark:text-night-muted">This page is not available. Return home to continue.</p>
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
                <ErrorBoundary><AnimatedRoutes /></ErrorBoundary>
              </BrowserRouter>
            </ProfilesProvider>
          </AuthProvider>
        </ToastProvider>
      </LanguageProvider>
    </ThemeProvider>
  )
}

