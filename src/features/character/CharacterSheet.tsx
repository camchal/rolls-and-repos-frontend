// FE-10 — the character sheet (FR-031), styled as a royal heraldic proclamation:
// a near-black heraldic ground, draped banners flanking a gold-signet portrait, and
// six slanted pennant stat panels. Pure presenter — displays backend fields with ZERO
// derivation (ADR-0011); the only logic is the rank-theme lookup and the presentation-
// derived Beyond Measure / Eternal Streak badges (FR-017, FR-019).
//
// Every colour, gradient, clip-path, transform and glow lives in heraldry.css as a class
// (no inline style, SEC-018). A pennant's gilded shine is keyed to its stat's tier via
// the rank-theme variables (var(--rank-accent) / var(--rank-glow) set by
// rankTier().className) — never a hardcoded per-tier colour.

import type { CharacterSheet as CharacterSheetModel } from '../../api/model'
import { Avatar } from './Avatar'
import './heraldry.css'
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
          return (
            <li key={ability.ability} className={`hrl__panel ${tier.className}`}>
              <div className="hrl__panel-skew">
                <span className="hrl__crest" aria-hidden="true">&#10022;</span>
                <div className="hrl__panel-inner">
                  <div className="hrl__panel-top">
                    <h3 className="hrl__code">{ability.ability}</h3>
                    <span className="hrl__tier">{tier.name}</span>
                  </div>

                  <div className="hrl__value" aria-hidden={ability.unmeasurable ? 'true' : undefined}>
                    {ability.unmeasurable ? (
                      <span className="hrl__infinity" aria-label="beyond measure">
                        &#8734;
                      </span>
                    ) : (
                      ability.value
                    )}
                  </div>

                  <div className="hrl__metric">{ability.drivingMetric}</div>

                  {ability.eternal ? <div className="hrl__flag">Eternal</div> : null}
                  {ability.partial ? <div className="hrl__flag hrl__flag--partial">Partial</div> : null}

                  {ability.explanation ? <p className="hrl__explain">{ability.explanation}</p> : null}
                </div>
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
