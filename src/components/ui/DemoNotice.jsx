import { ShieldCheck } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { supabaseConfigured } from '../../lib/supabase'

export default function DemoNotice({ className = '' }) {
  const { user } = useAuth()
  const liveAccount = supabaseConfigured && user?.authMode === 'supabase'
  const message = liveAccount
    ? <><strong>Account connected.</strong> Nearby discovery is optional, and your precise location is not shown to other members.</>
    : supabaseConfigured
      ? <><strong>Sign in to continue.</strong> Your account, matches, and messages are available after connecting your Tandem account.</>
      : <><strong>Account service unavailable.</strong> Tandem sign-in and member features require the configured account service.</>
  return (
    <aside
      role="note"
      aria-label={liveAccount ? 'Account connection status' : 'Account service status'}
      className={`flex min-h-14 items-center gap-2 border-y border-[#ead8c9] bg-[#fff5eb] px-4 py-2.5 text-[11px] leading-4 text-[#543a32] md:min-h-10 ${className}`}
    >
      <ShieldCheck size={14} className="mt-0.5 shrink-0 text-[#985239]" aria-hidden="true" />
      <p>{message}</p>
    </aside>
  )
}
