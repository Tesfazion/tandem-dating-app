import { FlaskConical } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { supabaseConfigured } from '../../lib/supabase'

export default function DemoNotice({ className = '' }) {
  const { user } = useAuth()
  const liveAccount = supabaseConfigured && user?.authMode === 'supabase'
  const message = liveAccount
    ? <><strong>Connected preview.</strong> Your account and member actions use Supabase. Tandem is not launch-ready: profiles are not identity-verified, reports have no staffed review team, and payments are disabled.</>
    : supabaseConfigured
      ? <><strong>Connected preview.</strong> Sign-up uses Supabase. The service is not launch-ready: moderation is unstaffed, age is self-declared, and payments are disabled. Sample content is fictional.</>
      : <><strong>Prototype demo.</strong> Accounts, profiles, matching, chat, safety reports, and checkout are simulations. Please use fictional details.</>
  return (
    <aside
      role="note"
      aria-label={liveAccount ? 'Connected service preview notice' : 'Prototype demo notice'}
      className={`flex min-h-14 items-center gap-2 border-y border-[#ead8c9] bg-[#fff5eb] px-4 py-2.5 text-[11px] leading-4 text-[#543a32] md:min-h-10 ${className}`}
    >
      <FlaskConical size={14} className="mt-0.5 shrink-0 text-[#985239]" aria-hidden="true" />
      <p>{message}</p>
    </aside>
  )
}
