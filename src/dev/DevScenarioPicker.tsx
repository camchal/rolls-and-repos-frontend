// DEV-ONLY scenario picker. Rendered only behind `import.meta.env.DEV` (see HomePage),
// so it is tree-shaken from production. Selecting a scenario drives the normal render
// path via the `@mock:` sentinel username handed to the page's submit handler.
//
// Presented as a hidden corner tray: an invisible top-left hotspot reveals it on hover
// (never shown on touch/mobile — see DevScenarioPicker.css), so it stays out of the way.

import './DevScenarioPicker.css'
import { SCENARIOS } from './mockScenarios'

interface DevScenarioPickerProps {
  onSelect: (mockUsername: string) => void
}

const GROUPS = ['Characters', 'States & errors'] as const

export function DevScenarioPicker({ onSelect }: DevScenarioPickerProps) {
  return (
    <div className="dev-tray">
      <div className="dev-tray__hotspot" aria-hidden="true" />
      <div className="dev-tray__panel">
        <div className="rounded border border-dashed border-amber-400 bg-amber-50 p-3 text-sm shadow-lg">
          <label htmlFor="dev-scenario" className="mb-1 block font-semibold text-amber-800">
            🧪 Dev preview — fake result types (never shown in production)
          </label>
          <select
            id="dev-scenario"
            defaultValue=""
            className="w-full rounded border border-amber-300 bg-white p-2 text-slate-900"
            onChange={(event) => {
              const key = event.target.value
              if (key) onSelect(`@mock:${key}`)
            }}
          >
            <option value="" disabled>
              Preview a result…
            </option>
            {GROUPS.map((group) => (
              <optgroup key={group} label={group}>
                {SCENARIOS.filter((scenario) => scenario.group === group).map((scenario) => (
                  <option key={scenario.key} value={scenario.key}>
                    {scenario.label}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
      </div>
    </div>
  )
}
