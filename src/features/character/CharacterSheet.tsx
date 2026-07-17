// FE-10 — composes the full character sheet (FR-031): avatar + login, class, level,
// overall rank, and the six ability cards with their tiers. This is a pure presenter
// — it displays backend fields and does ZERO derivation (ADR-0011); the only logic is
// the rank-theme lookup (presentation). The avatar is extracted & hardened in FE-11.

import type { CharacterSheet as CharacterSheetModel } from '../../api/model'
import { safeAvatarUrl } from '../../security/safeUrl'
import { AbilityScoreCard } from './AbilityScoreCard'
import { ClassBadge } from './ClassBadge'
import { rankTier } from './rankTheme'

interface CharacterSheetProps {
  sheet: CharacterSheetModel
}

export function CharacterSheet({ sheet }: CharacterSheetProps) {
  const overall = rankTier(sheet.overallRank)
  const avatar = safeAvatarUrl(sheet.avatarUrl)
  const uncalibrated = sheet.calibrationVersion.includes('uncalibrated')

  return (
    <section
      aria-label={`Character sheet for ${sheet.login}`}
      className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
    >
      <header className="flex items-center gap-4">
        {avatar ? (
          <img
            src={avatar}
            alt={`${sheet.login}'s GitHub avatar`}
            width={96}
            height={96}
            loading="lazy"
            referrerPolicy="no-referrer"
            decoding="async"
            className="h-24 w-24 rounded-full"
          />
        ) : (
          <div
            role="img"
            aria-label={`${sheet.login} avatar placeholder`}
            className="flex h-24 w-24 items-center justify-center rounded-full bg-slate-200 text-2xl font-bold text-slate-500"
          >
            {sheet.login.slice(0, 1).toUpperCase()}
          </div>
        )}
        <div className="flex flex-col items-start gap-1">
          <h2 className="text-2xl font-bold text-slate-900">{sheet.login}</h2>
          <div className="flex items-center gap-2">
            <ClassBadge characterClass={sheet.class} />
            <span className="text-sm text-slate-600">Level {sheet.level}</span>
          </div>
          <span className={`rounded px-2 py-0.5 text-xs font-semibold rank-badge ${overall.className}`}>
            {overall.name}
          </span>
        </div>
      </header>

      <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {sheet.abilities.map((ability) => (
          <li key={ability.ability}>
            <AbilityScoreCard ability={ability} />
          </li>
        ))}
      </ul>

      <footer className="mt-4 text-xs text-slate-400">
        {uncalibrated && <span>Scores are uncalibrated. </span>}
        <span>
          calibration {sheet.calibrationVersion} · rank {sheet.rankVersion}
        </span>
      </footer>
    </section>
  )
}
