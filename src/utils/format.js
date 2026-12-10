// Format distance in km or m.
export function formatDistance(km) {
  if (km == null) return ''
  return km < 1 ? `${Math.round(km * 1000)} m away` : `${Math.round(km)} km away`
}

// Format a timestamp string for chat bubbles.
export function formatTime(ts) {
  if (!ts) return ''
  if (typeof ts === 'string') return ts
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

