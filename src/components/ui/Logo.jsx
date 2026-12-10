import { cn } from '../../utils/cn'

// Tandem symbol: two overlapping circles (oxblood + saffron, darker overlap)
export function LogoMark({ className, dark = false }) {
  return (
    <svg viewBox="0 0 32 24" className={cn('h-5 w-auto', className)} aria-hidden="true">
      <circle cx="10" cy="12" r="9" fill={dark ? '#F3E4E4' : '#4A1420'} opacity={dark ? 0.85 : 1} />
      <circle cx="21" cy="12" r="9" fill="#F2A900" opacity="0.9" />
      <clipPath id="tandemClipA"><circle cx="10" cy="12" r="9" /></clipPath>
      <circle cx="21" cy="12" r="9" fill="#8A5A00" clipPath="url(#tandemClipA)" opacity="0.55" style={{ mixBlendMode: 'multiply' }} />
    </svg>
  )
}

// Lowercase wordmark with the symbol. dark=true renders for dark surfaces.
export default function Logo({ dark = false, className }) {
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <LogoMark dark={dark} />
      <span className={cn('font-display text-2xl font-semibold tracking-tight lowercase', dark ? 'text-white' : 'text-oxblood-700')}>
        tandem
      </span>
    </span>
  )
}

