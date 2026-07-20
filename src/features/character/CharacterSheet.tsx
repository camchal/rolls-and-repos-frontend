// FE-10 - the character sheet (FR-031), a royal heraldic proclamation on a near-black
// ground. The header presents Class, Level and Rank as three skewed pennant cards
// (Class in its own signature colour; Level and Rank colour-rated on the tier ladder),
// echoing the six slanted ability panels below. Pure presenter - displays backend
// fields with ZERO derivation (ADR-0011); the only logic is the rank-theme lookup, the
// presentation Beyond Measure / Eternal Streak badges (FR-017, FR-019), and mapping the
// Level value onto the tier colour ladder for the Level card.
//
// Each pennant is a toggle button: clicking it expands the tier range bar (FR-030) that
// shows the real GitHub numbers behind each tier. Every colour, gradient, clip-path,
// transform and glow lives in heraldry.css as a class (no inline style, SEC-018); a
// pennant's gilded shine is keyed to its stat's tier via the rank-theme variables.

import { useState } from 'react'
import type { CharacterSheet as CharacterSheetModel } from '../../api/model'
import { githubProfileUrl } from '../../security/safeUrl'
import { Avatar } from './Avatar'
import './heraldry.css'
import { rankTier } from './rankTheme'
import { TierRangeBar } from './TierRangeBar'

/** Shown when the subject has set no GitHub bio (an empty-state, not an error). */
const NO_BIO = 'No bio found: maybe one day..'

// Level (1–20) carries no backend tier, so for the Level card we bucket its value onto
// the same v0 Common→Mythic lower-bound ladder the ability scores use - so Level is
// colour-rated like Rank and the abilities. Presentation-only (ADR-0011).
const LEVEL_TIER_BOUNDS = [3, 8, 11, 14, 17, 20]
function levelTierIndex(level: number): number {
  let idx = 0
  for (let i = 0; i < LEVEL_TIER_BOUNDS.length; i++) if (level >= LEVEL_TIER_BOUNDS[i]!) idx = i
  return idx
}

interface CharacterSheetProps {
  sheet: CharacterSheetModel
}

export function CharacterSheet({ sheet }: CharacterSheetProps) {
  const [openAbility, setOpenAbility] = useState<string | null>(null)
  const overall = rankTier(sheet.overallRank)
  const levelRank = rankTier(levelTierIndex(sheet.level))
  const uncalibrated = sheet.calibrationVersion.includes('uncalibrated')
  const beyondMeasure = sheet.abilities.some((ability) => ability.unmeasurable === true)
  const eternalStreak = sheet.abilities.some((ability) => ability.eternal === true)
  // Bio is presentation-only: trim, and fall back to the friendly empty-state copy.
  const bio = sheet.bio?.trim() ?? ''
  const hasBio = bio.length > 0
  // Built from the (validated) login and pinned to github.com; null only if login is blank.
  const profileUrl = githubProfileUrl(sheet.login)

  return (
    <section className="hrl" aria-label={`Character sheet for ${sheet.login}`}>
      <div className="hrl__fleur" aria-hidden="true" />

      <header className="hrl__header">
        <div className="hrl__id">
          <div className="hrl__id-portrait">
            <Avatar avatarUrl={sheet.avatarUrl} login={sheet.login} />
          </div>
          <h2 className="hrl__login">
            <span className="hrl__at" aria-hidden="true">@</span>
            {sheet.login}
          </h2>
        </div>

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

        <div className="hrl__trio">
          <div className="hrl__stat hrl__stat--class" data-class={sheet.class}>
            <span className="hrl__stat-crest" aria-hidden="true">&#10022;</span>
            <span className="hrl__stat-in">
              <span className="hrl__stat-label">Class</span>
              <span className="hrl__stat-value hrl__stat-value--text">{sheet.class}</span>
            </span>
          </div>
          <div className={`hrl__stat ${levelRank.className}`}>
            <span className="hrl__stat-crest" aria-hidden="true">&#10022;</span>
            <span className="hrl__stat-in">
              <span className="hrl__stat-label">Level</span>
              <span className="hrl__stat-value">{sheet.level}</span>
            </span>
          </div>
          <div className={`hrl__stat ${overall.className}`}>
            <span className="hrl__stat-crest" aria-hidden="true">&#10022;</span>
            <span className="hrl__stat-in">
              <span className="hrl__stat-label">Rank</span>
              <span className="hrl__stat-value hrl__stat-value--text">{overall.name}</span>
            </span>
          </div>
        </div>
      </header>

      <p className={`hrl__bio${hasBio ? '' : ' hrl__bio--empty'}`}>
        {hasBio ? bio : NO_BIO}
      </p>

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
        {profileUrl && (
          <a
            className="hrl__gh"
            href={profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`View @${sheet.login} on GitHub`}
          >
            <svg
              className="hrl__gh-mark"
              viewBox="0 0 16 16"
              width="16"
              height="16"
              aria-hidden="true"
              fill="currentColor"
            >
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
            </svg>
            View on GitHub
          </a>
        )}
        <span className="hrl__foot-meta">
          {uncalibrated && <span>Scores are uncalibrated. </span>}
          calibration {sheet.calibrationVersion} · rank {sheet.rankVersion}
        </span>
      </footer>
    </section>
  )
}
