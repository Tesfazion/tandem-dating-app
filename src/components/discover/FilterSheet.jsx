import { useState } from 'react'
import BottomSheet from '../ui/BottomSheet'
import Button from '../ui/Button'
import Chip from '../ui/Chip'
import constants from '../../data/constants.json'
import cities from '../../data/cities.json'
import { DEFAULT_FILTERS } from './filterUtils'

export default function FilterSheet({ open, onClose, onApply, value }) {
  const [filters, setFilters] = useState(value || DEFAULT_FILTERS)

  const set = (patch) => setFilters((current) => ({ ...current, ...patch }))
  const validAgeRange = Number(filters.ageMin) >= 21 && Number(filters.ageMax) <= 100 && Number(filters.ageMin) <= Number(filters.ageMax)

  return (
    <BottomSheet open={open} onClose={onClose} title="Discovery filters">
      <div className="space-y-6 text-sm">
        <div>
          <p className="mb-2 font-semibold text-ink-900">Age range</p>
          <div className="flex items-center gap-3">
            <label className="sr-only" htmlFor="filter-age-min">Minimum age</label>
            <input id="filter-age-min" type="number" min={21} max={100} value={filters.ageMin} onChange={(event) => set({ ageMin: event.target.value === '' ? '' : Number(event.target.value) })} className="h-11 w-24 rounded-[14px] border border-line-200 px-3" />
            <span className="text-ink-500">to</span>
            <label className="sr-only" htmlFor="filter-age-max">Maximum age</label>
            <input id="filter-age-max" type="number" min={21} max={100} value={filters.ageMax} onChange={(event) => set({ ageMax: event.target.value === '' ? '' : Number(event.target.value) })} className="h-11 w-24 rounded-[14px] border border-line-200 px-3" />
          </div>
          {!validAgeRange && <p role="alert" className="mt-2 text-xs text-error">Enter ages from 21 to 100, with the minimum no greater than the maximum.</p>}
        </div>

        <div>
          <label htmlFor="filter-distance" className="mb-1 block font-semibold text-ink-900">Maximum distance</label>
          <input id="filter-distance" type="range" min={1} max={100} value={filters.maxDistance} onChange={(event) => set({ maxDistance: Number(event.target.value) })} className="w-full accent-saffron-500" />
          <p className="text-xs text-ink-500">Within {filters.maxDistance} km of the sample city</p>
        </div>

        <fieldset>
          <legend className="mb-2 font-semibold text-ink-900">City</legend>
          <div className="flex flex-wrap gap-2">
            <Chip selected={filters.city === 'Anywhere'} onClick={() => set({ city: 'Anywhere' })}>Anywhere</Chip>
            {cities.map((city) => <Chip key={city.name} selected={filters.city === city.name} onClick={() => set({ city: city.name })}>{city.name}</Chip>)}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-2 font-semibold text-ink-900">Show me</legend>
          <div className="flex flex-wrap gap-2">
            {constants.interestedIn.map((option) => <Chip key={option} selected={filters.interestedIn === option} onClick={() => set({ interestedIn: option })}>{option}</Chip>)}
          </div>
        </fieldset>

        <label className="flex items-center justify-between gap-4">
          <span><span className="block font-medium text-ink-900">Profiles with a sample badge</span><span className="block text-xs text-ink-500">Badges are fictional in this demo.</span></span>
          <input type="checkbox" checked={filters.verifiedOnly} onChange={(event) => set({ verifiedOnly: event.target.checked })} className="h-5 w-5 accent-saffron-500" />
        </label>

        <div className="flex gap-3 pt-2">
          <Button variant="neutral" className="flex-1" onClick={() => { setFilters(DEFAULT_FILTERS); onApply(null) }}>Clear all</Button>
          <Button className="flex-1" disabled={!validAgeRange} onClick={() => onApply(filters)}>Apply filters</Button>
        </div>
      </div>
    </BottomSheet>
  )
}
