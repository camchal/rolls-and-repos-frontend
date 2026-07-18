// FE-10 — the character sheet (FR-031), styled as a royal heraldic proclamation:
// a near-black heraldic ground, draped banners flanking a gold-signet portrait, and
// six slanted pennant stat panels. Pure presenter — displays backend fields with ZERO
// derivation (ADR-0011); the only logic is the rank-theme lookup and the presentation-
// derived Beyond Measure / Eternal Streak badges (FR-017, FR-019).
//
// Each pennant is a toggle button: clicking it expands the tier range bar (FR-030) that
// shows the real GitHub numbers behind each tier. Every colour, gradient, clip-path,
// transform and glow lives in heraldry.css as a class (no inline style, SEC-018); a
// pennant's gilded shine is keyed to its stat's tier via the rank-theme variables.

import { useState } from 'react'
import type { CharacterSheet as CharacterSheetModel } from '../../api/model'
import { Avatar } from './Avatar'
import './heraldry.css'
import { rankTier } from './rankTheme'
import { TierRangeBar } from './TierRangeBar'

interface CharacterSheetProps {
  sheet: CharacterSheetModel
}

export function CharacterSheet({ sheet }: CharacterSheetProps) {
  const [openAbility, setOpenAbility] = useState<string | null>(null)
  const overall = rankTier(sheet.overallRank)
  const uncalibrated = sheet.calibrationVersion.includes('uncalibrated')
  const beyondMeasure = sheet.abilities.some((ability) => ability.unmeasurable === true)
  const eternalStreak = sheet.abilities.some((ability) => ability.eternal === true)

  return (
    <section className="hrl" aria-label={`Character sheet for ${sheet.login}`}>
      <div className="hrl__fleur" aria-hidden="true" />

      <header className="hrl__header">
        <div className="hrl__drape hrl__drape--left" aria-hidden="true" />
        <div className="hrl__drape hrl__drape--right" aria-hidden="true" />

        <div className="hrl__portrait">
          <div className="hrl__portrait-ring" aria-hidden="true" />
          <Avatar avatarUrl={sheet.avatarUrl} login={sheet.login} />
        </div>

        <div className="hrl__marquee">
          <h2 className="hrl__login">
            <span className="hrl__at" aria-hidden="true">@</span>
            {sheet.login}
          </h2>
          <p className="hrl__subline">
            <span className="hrl__class">{sheet.class}</span>
            <span className="hrl__sep" aria-hidden="true">&#10022;</span>
            <span className="hrl__level" aria-label={`Level ${sheet.level}`}>
              Level <span className="hrl__level-num">{sheet.level}</span>
            </span>
          </p>
          {(beyondMeasure || eternalStreak) && (
            <div className="hrl__badges">
              {beyondMeasure && (
                <span
                  className="hrl__badge"
                  title="So active that GitHub could not fully measure this profile"
                >
                  Beyond Measure
                </span>
              )}
              {eternalStreak && (
                <span
                  className="hrl__badge"
                  title="A contribution streak that runs past GitHub's one-year measurement window"
                >
                  Eternal Streak
                </span>
              )}
            </div>
          )}
        </div>

        <div className={`hrl__rank ${overall.className}`}>
          <span className="hrl__rank-crest" aria-hidden="true">&#10022;</span>
          <span className="hrl__rank-label">Rank</span>
          <span className="hrl__rank-value">{sheet.overallRank}</span>
          <span className="hrl__rank-name">{overall.name}</span>
        </div>
      </header>

      <ul className="hrl__stats">
        {sheet.abilities.map((ability) => {
          const tier = rankTier(ability.tierIndex)
          const open = openAbility === ability.ability
          const barId = `range-${ability.ability}`
          // Unmeasurable stats carry a safe Common sentinel tier; show them as their own
          // beyond-measure look and label (FR-017), never as the Common sentinel.
          const beyond = ability.unmeasurable === true
          const cardClass = beyond ? 'rank-tier beyond-measure-card' : tier.className
          const tierName = beyond ? 'Infinite' : tier.name
          return (
            <li key={ability.ability} className={`hrl__panel ${cardClass}${open ? ' is-open' : ''}`}>
              <div className="hrl__panel-skew">
                <span className="hrl__crest" aria-hidden="true">&#10022;</span>
                <button
                  type="button"
                  className="hrl__panel-btn"
                  aria-expanded={open}
                  aria-controls={barId}
                  onClick={() => setOpenAbility((current) => (current === ability.ability ? null : ability.ability))}
                >
                  <span className="hrl__panel-top">
                    <span className="hrl__code">{ability.ability}</span>
                    <span className="hrl__tier">{tierName}</span>
                  </span>

                  <span className="hrl__value">
                    {ability.unmeasurable ? (
                      <span className="hrl__infinity" aria-label="beyond measure">
                        &#8734;
                      </span>
                    ) : (
                      ability.value
                    )}
                  </span>

                  <span className="hrl__metric">{ability.drivingMetric}</span>

                  {ability.eternal ? <span className="hrl__flag">Eternal</span> : null}
                  {ability.partial ? <span className="hrl__flag hrl__flag--partial">Partial</span> : null}

                  {ability.explanation ? <span className="hrl__explain">{ability.explanation}</span> : null}

                  <span className="hrl__hint" aria-hidden="true">{open ? 'Hide details' : 'Show details'}</span>
                </button>

                {open ? <TierRangeBar id={barId} ability={ability} /> : null}
              </div>
            </li>
          )
        })}
      </ul>

      <footer className="hrl__foot">
        {uncalibrated && <span>Scores are uncalibrated. </span>}
        <span>
          calibration {sheet.calibrationVersion} · rank {sheet.rankVersion}
        </span>
      </footer>
    </section>
  )
}
