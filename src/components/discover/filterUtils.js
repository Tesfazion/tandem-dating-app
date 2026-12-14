export const DEFAULT_FILTERS = {
  ageMin: 21,
  ageMax: 45,
  maxDistance: 50,
  city: 'Anywhere',
  interestedIn: 'Everyone',
  verifiedOnly: false,
}

export function getActiveFilterLabels(filters) {
  if (!filters) return []
  const labels = []
  if (filters.ageMin !== DEFAULT_FILTERS.ageMin || filters.ageMax !== DEFAULT_FILTERS.ageMax) {
    labels.push(`Age ${filters.ageMin}–${filters.ageMax}`)
  }
  if (filters.maxDistance !== DEFAULT_FILTERS.maxDistance) labels.push(`Within ${filters.maxDistance} km`)
  if (filters.city !== DEFAULT_FILTERS.city) labels.push(filters.city)
  if (filters.interestedIn !== DEFAULT_FILTERS.interestedIn) labels.push(filters.interestedIn)
  if (filters.verifiedOnly) labels.push('Sample badge shown')
  return labels
}
