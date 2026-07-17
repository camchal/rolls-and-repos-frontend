// FE-10 — composes the full character sheet (FR-031): avatar + login, class, level,
// overall rank, and the six ability cards with their tiers. This is a pure presenter
// — it displays backend fields and does ZERO derivation (ADR-0011); the only logic is
// the rank-theme lookup (presentation). The avatar is extracted & hardened in FE-11.

import type { CharacterSheet as CharacterSheetModel } from '../../api/model'
import { AbilityScoreCard } from './AbilityScoreCard'
import { Avatar } from './Avatar'
import { ClassBadge } from './ClassBadge'
import { rankTier } from './rankTheme'

interface CharacterSheetProps {
  sheet: CharacterSheetModel
}

export function CharacterSheet({ sheet }: CharacterSheetProps) {
  const overall = rankTier(sheet.overallRank)
  const uncalibrated = sheet.calibrationVersion.includes('uncalibrated')
  // Presentation-derived (not derivation): flag a sheet whose owner is so active that
  // GitHub couldn't measure some stats (FR-017). A badge of honour, not an error.
  const beyondMeasure = sheet.abilities.some((ability) => ability.unmeasurable === true)

  return (
    <section
      aria-label={`Character sheet for ${sheet.login}`}
      className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
    >
      <header className="flex items-center gap-4">
        <Avatar avatarUrl={sheet.avatarUrl} login={sheet.login} />
        <div className="flex flex-col items-start gap-1">
          <h2 className="text-2xl font-bold text-slate-900">{sheet.login}</h2>
          <div className="flex items-center gap-2">
            <ClassBadge characterClass={sheet.class} />
            <span className="text-sm text-slate-600">Level {sheet.level}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded px-2 py-0.5 text-xs font-semibold rank-badge ${overall.className}`}>
              {overall.name}
            </span>
            {beyondMeasure && (
              <span
                className="rounded px-2 py-0.5 text-xs font-semibold beyond-measure"
                title="So active that GitHub couldn't fully measure this profile"
              >
                ⚡ Beyond Measure
              </span>
            )}
          </div>
        </div>
      </header>

      <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {sheet.abilities.map((ability) => (
          <li key={ability.ability}>
            <AbilityScoreCard ability={ability} />
          </li>
        ))}
      </ul>

      <footer className="mt-4 text-xs text-slate-600">
        {uncalibrated && <span>Scores are uncalibrated. </span>}
        <span>
          calibration {sheet.calibrationVersion} · rank {sheet.rankVersion}
        </span>
      </footer>
    </section>
  )
}
