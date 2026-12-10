import { useState } from 'react'
import BottomSheet from '../ui/BottomSheet'
import Button from '../ui/Button'
import Chip from '../ui/Chip'
import constants from '../../data/constants.json'
import cities from '../../data/cities.json'

const DEFAULTS = { ageMin: 21, ageMax: 45, maxDistance: 50, city: 'Anywhere', interestedIn: 'Everyone', verifiedOnly: false }

// Discovery filters, shown in a bottom sheet.
export default function FilterSheet({ open, onClose, onApply }) {
  const [f, setF] = useState(DEFAULTS)

  const set = (patch) => setF((s) => ({ ...s, ...patch }))

  return (
    <BottomSheet open={open} onClose={onClose} title="Discovery filters">
      <div className="space-y-6 text-sm">
        {/* Age range */}
        <div>
          <p className="mb-2 font-semibold text-ink-900">Age</p>
          <div className="flex items-center gap-3">
            <input type="number" min={21} max={45} value={f.ageMin} aria-label="Minimum age"
              onChange={(e) => set({ ageMin: +e.target.value })}
              className="h-11 w-20 rounded-[14px] border border-line-200 px-3" />
            <span className="text-ink-500">to</span>
            <input type="number" min={21} max={45} value={f.ageMax} aria-label="Maximum age"
              onChange={(e) => set({ ageMax: +e.target.value })}
              className="h-11 w-20 rounded-[14px] border border-line-200 px-3" />
          </div>
        </div>

        {/* Distance */}
        <div>
          <p className="mb-1 font-semibold text-ink-900">Maximum distance</p>
          <input type="range" min={1} max={100} value={f.maxDistance} aria-label="Maximum distance in km"
            onChange={(e) => set({ maxDistance: +e.target.value })} className="w-full accent-persimmon-500" />
          <p className="text-xs text-ink-500">{f.maxDistance} km</p>
        </div>

        {/* City */}
        <div>
          <p className="mb-2 font-semibold text-ink-900">City</p>
          <div className="flex flex-wrap gap-2">
            <Chip selected={f.city === 'Anywhere'} onClick={() => set({ city: 'Anywhere' })}>Anywhere</Chip>
            {cities.map((c) => (
              <Chip key={c.name} selected={f.city === c.name} onClick={() => set({ city: c.name })}>{c.name}</Chip>
            ))}
          </div>
        </div>

        {/* Interested in */}
        <div>
          <p className="mb-2 font-semibold text-ink-900">Show me</p>
          <div className="flex flex-wrap gap-2">
            {constants.interestedIn.map((o) => (
              <Chip key={o} selected={f.interestedIn === o} onClick={() => set({ interestedIn: o })}>{o}</Chip>
            ))}
          </div>
        </div>

        {/* Verified only */}
        <label className="flex items-center justify-between">
          <span className="font-medium text-ink-900">Verified profiles only</span>
          <input type="checkbox" checked={f.verifiedOnly} onChange={(e) => set({ verifiedOnly: e.target.checked })}
            className="h-5 w-5 accent-persimmon-500" />
        </label>

        <div className="flex gap-3 pt-2">
          <Button variant="neutral" className="flex-1" onClick={() => { setF(DEFAULTS); onApply(DEFAULTS) }}>Reset</Button>
          <Button className="flex-1" onClick={() => onApply(f)}>Apply</Button>
        </div>
      </div>
    </BottomSheet>
  )
}
