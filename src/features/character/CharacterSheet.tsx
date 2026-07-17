// FE-10 — composes the full character sheet (FR-031) as a 16-bit JRPG "STATUS" window:
// framed portrait + login, class banner, LV badge, overall-rank gem, and the six
// ability cards. Pure presenter — displays backend fields with ZERO derivation
// (ADR-0011); the only logic is the rank-theme lookup and a presentation-derived
// "Beyond Measure" badge when any stat is unmeasurable (FR-017).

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
  const beyondMeasure = sheet.abilities.some((ability) => ability.unmeasurable === true)
  const eternalStreak = sheet.abilities.some((ability) => ability.eternal === true)

  return (
    <section aria-label={`Character sheet for ${sheet.login}`} className="jrpg-window jrpg-sheet">
      <header className="jrpg-sheet__head">
        <div className="jrpg-portrait">
          <Avatar avatarUrl={sheet.avatarUrl} login={sheet.login} />
        </div>
        <div>
          <h2 className="jrpg-name font-pixel">{sheet.login}</h2>
          <div className="jrpg-sheet__meta">
            <ClassBadge characterClass={sheet.class} />
            <span className="jrpg-lv font-pixel" aria-label={`Level ${sheet.level}`}>
              Lv <b>{sheet.level}</b>
            </span>
          </div>
          <div className="jrpg-badges">
            <span className={`jrpg-gem ${overall.className}`}>{overall.name}</span>
            {beyondMeasure && (
              <span
                className="jrpg-gem beyond-measure"
                title="So active that GitHub couldn't fully measure this profile"
              >
                Beyond Measure
              </span>
            )}
            {eternalStreak && (
              <span
                className="jrpg-gem beyond-measure"
                title="A contribution streak that runs past GitHub's one-year measurement window"
              >
                Eternal Streak
              </span>
            )}
          </div>
        </div>
      </header>

      <ul className="jrpg-grid">
        {sheet.abilities.map((ability) => (
          <li key={ability.ability}>
            <AbilityScoreCard ability={ability} />
          </li>
        ))}
      </ul>

      <footer className="jrpg-foot">
        {uncalibrated && <span>Scores are uncalibrated. </span>}
        <span>
          calibration {sheet.calibrationVersion} · rank {sheet.rankVersion}
        </span>
      </footer>
    </section>
  )
}
