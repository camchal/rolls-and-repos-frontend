// FE-10 - the character sheet (FR-031), a carved stone tomb-slab in the Crypt of
// Commits theme (docs/crypt-redesign.md). The header seats the avatar in an arched
// niche flanked by gargoyles, presents Class / Level / Rank as carved stone plates
// (Rank as the wax-seal medallion, the verdict of the summoning), then the
// summoning-circle hex radar, the epitaph bio, and six reliquary plaques.
//
// Pure presenter - displays backend fields with ZERO derivation (ADR-0011); the only
// logic is the rank-theme lookup, the presentation Beyond Measure / Eternal Streak
// badges (FR-017, FR-019), and mapping the Level value onto the tier colour ladder
// for the Level plate.
//
// Each plaque is a toggle button: clicking it expands the tier range bar (FR-030)
// that shows the real GitHub numbers behind each tier. The radar cross-highlights
// with the plaques (hover a vertex to light its plaque and vice versa; clicking a
// vertex expands the plaque). Every colour, gradient, transform and glow lives in
// crypt.css as a class (no inline style, SEC-018).

import { useState } from 'react'
import type { CharacterSheet as CharacterSheetModel } from '../../api/model'
import { useMediaQuery } from '../../app/useMediaQuery'
import { githubProfileUrl } from '../../security/safeUrl'
import { Avatar } from './Avatar'
import './crypt.css'
import { HexRadar } from './HexRadar'
import { rankTier } from './rankTheme'
import { TierRangeBar } from './TierRangeBar'

/** Shown when the subject has set no GitHub bio (an empty-state, not an error). */
const NO_BIO = 'No bio found: maybe one day..'

// Level (1-20) carries no backend tier, so for the Level plate we bucket its value onto
// the same v0 Common->Mythic lower-bound ladder the ability scores use - so Level is
// colour-rated like Rank and the abilities. Presentation-only (ADR-0011); this is the
// ONE allowed local mapping (LEVEL_TIER_BOUNDS).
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
  const [litAbility, setLitAbility] = useState<string | null>(null)
  // Matches the .crypt__stats two-column breakpoint. In two-column mode the plaques
  // expand as row PAIRS (both cards show their range bars), so a row never renders
  // one tall card beside a stretched empty one; single-column keeps individual toggles.
  const paired = useMediaQuery('(min-width: 561px)')
  const openIndex = sheet.abilities.findIndex((a) => a.ability === openAbility)
  const isOpenAt = (index: number, code: string) =>
    paired
      ? openIndex >= 0 && Math.floor(index / 2) === Math.floor(openIndex / 2)
      : openAbility === code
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

  const toggleAbility = (code: string) => {
    const index = sheet.abilities.findIndex((a) => a.ability === code)
    setOpenAbility(isOpenAt(index, code) ? null : code)
  }

  return (
    // The overall tier class on the section seeds --rank-glow for the medallion halo
    // (and anything else that wants the sheet's verdict colour); the trio and plaques
    // still override it with their own tier classes.
    <section className={`crypt ${overall.className}`} aria-label={`Character sheet for ${sheet.login}`}>
      <div className="crypt__gargoyle crypt__gargoyle--left" aria-hidden="true" />
      <div className="crypt__gargoyle crypt__gargoyle--right" aria-hidden="true" />

      <header className="crypt__header">
        <div className="crypt__medallion">
          <Avatar avatarUrl={sheet.avatarUrl} login={sheet.login} />
          <span className="crypt__medallion-shade" aria-hidden="true" />
          <span className="crypt__wreath" aria-hidden="true" />
        </div>

        <div className="crypt__identity">
          <div className="crypt__name-row">
            <h2 className="crypt__login">
              <span className="crypt__at" aria-hidden="true">@</span>
              {sheet.login}
            </h2>
            {/* The subject's real GitHub profile, right on the banner. The arrow glyph
                plus title/aria make the new-tab jump obvious. */}
            {profileUrl && (
              <a
                className="crypt__gh-profile"
                href={profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`View @${sheet.login} on GitHub (opens a new tab)`}
                title={`View @${sheet.login} on GitHub (new tab)`}
              >
                <svg
                  className="crypt__gh-mark"
                  viewBox="0 0 16 16"
                  width="18"
                  height="18"
                  aria-hidden="true"
                  fill="currentColor"
                >
                  <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
                </svg>
                <span className="crypt__gh-arrow" aria-hidden="true">&#8599;</span>
              </a>
            )}
          </div>

          {(beyondMeasure || eternalStreak) && (
            <div className="crypt__badges">
            {beyondMeasure && (
              <span
                className="crypt__badge"
                title="So active that GitHub could not fully measure this profile"
              >
                Beyond Measure
              </span>
            )}
            {eternalStreak && (
              <span
                className="crypt__badge crypt__badge--eternal"
                title="A contribution streak that runs past GitHub's one-year measurement window"
              >
                Eternal Streak
              </span>
            )}
            </div>
          )}

          <div className="crypt__trio">
          <div className="crypt__stat crypt__stat--class" data-class={sheet.class}>
            <span className="crypt__rune" aria-hidden="true">&#10022;</span>
            <span>
              <span className="crypt__stat-label">Class</span>
              <span className="crypt__stat-value crypt__stat-value--text">{sheet.class}</span>
            </span>
          </div>
          <div className={`crypt__stat ${levelRank.className}`}>
            <span className="crypt__rune" aria-hidden="true">&#10022;</span>
            <span>
              <span className="crypt__stat-label">Level</span>
              <span className="crypt__stat-value">{sheet.level}</span>
            </span>
          </div>
          <div className={`crypt__stat crypt__stat--rank ${overall.className}`}>
            <span className="crypt__seal" aria-hidden="true" />
            <span>
              <span className="crypt__stat-label">Rank</span>
              <span className="crypt__stat-value crypt__stat-value--text">{overall.name}</span>
            </span>
          </div>
          </div>
        </div>
      </header>

      <p className={`crypt__bio${hasBio ? '' : ' crypt__bio--empty'}`}>
        {hasBio ? bio : NO_BIO}
      </p>

      <HexRadar
        abilities={sheet.abilities}
        activeAbility={litAbility ?? openAbility}
        onHover={setLitAbility}
        onSelect={toggleAbility}
      />

      <ul className="crypt__stats">
        {sheet.abilities.map((ability, index) => {
          const tier = rankTier(ability.tierIndex)
          const open = isOpenAt(index, ability.ability)
          const lit = litAbility === ability.ability
          const barId = `range-${ability.ability}`
          // Unmeasurable stats carry a safe Common sentinel tier; show them as their own
          // beyond-measure look and label (FR-017), never as the Common sentinel.
          const beyond = ability.unmeasurable === true
          const cardClass = beyond ? 'rank-tier beyond-measure-card' : tier.className
          const tierName = beyond ? 'Infinite' : tier.name
          return (
            <li
              key={ability.ability}
              className={`crypt__panel ${cardClass}${open ? ' is-open' : ''}${lit ? ' is-lit' : ''}`}
              onMouseEnter={() => setLitAbility(ability.ability)}
              onMouseLeave={() => setLitAbility(null)}
            >
              <span className="crypt__gem" aria-hidden="true" />
              <button
                type="button"
                className="crypt__panel-btn"
                aria-expanded={open}
                aria-controls={barId}
                onClick={() => toggleAbility(ability.ability)}
                onFocus={() => setLitAbility(ability.ability)}
                onBlur={() => setLitAbility(null)}
              >
                <span className="crypt__panel-top">
                  <span className="crypt__code">{ability.ability}</span>
                  <span className="crypt__tier">{tierName}</span>
                </span>

                <span className="crypt__value">
                  {ability.unmeasurable ? (
                    <span className="crypt__infinity" aria-label="beyond measure">
                      &#8734;
                    </span>
                  ) : (
                    ability.value
                  )}
                </span>

                <span className="crypt__metric">{ability.drivingMetric}</span>

                {ability.eternal ? <span className="crypt__flag">Eternal</span> : null}
                {ability.partial ? <span className="crypt__flag crypt__flag--partial">Partial</span> : null}

                {ability.explanation ? <span className="crypt__explain">{ability.explanation}</span> : null}

                <span className="crypt__hint" aria-hidden="true">{open ? 'Hide details' : 'Show details'}</span>
              </button>

              {open ? <TierRangeBar id={barId} ability={ability} /> : null}
            </li>
          )
        })}
      </ul>

      <footer className="crypt__foot">
        <span className="crypt__foot-meta">
          {uncalibrated && <span>Scores are uncalibrated. </span>}
          calibration {sheet.calibrationVersion} &middot; rank {sheet.rankVersion}
        </span>
      </footer>
    </section>
  )
}
