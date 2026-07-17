// FE-9 — one ability as a 16-bit JRPG stat card: pixel code + value, a segmented
// HP-style meter (value/20), the driving metric (FR-030), and a tier "gem" badge.
// Every subject-influenced string is an escaped JSX text node (SEC-015); tier colour
// comes from CSS classes only, never inline style (SEC-018).
//
// FR-017/018 — an unmeasurable ability (WIS on hyper-active accounts) shows ∞ in a
// cosmic frame instead of its sentinel value; a partial ability (CON from age alone)
// carries a "Partial" ribbon.

import type { AbilityScore } from '../../api/model'
import { rankTier } from './rankTheme'

interface AbilityScoreCardProps {
  ability: AbilityScore
}

/** Animated frame modifier for the top two tiers. */
const TIER_MODIFIER: Record<number, string> = {
  4: 'jrpg-card--legendary',
  5: 'jrpg-card--mythic',
}

const SEGMENTS = 20

function Meter({ value }: { value: number }) {
  // Decorative: the score is already announced as text, so hide the pips from AT.
  return (
    <div className="jrpg-meter" aria-hidden="true">
      {Array.from({ length: SEGMENTS }, (_, i) => (
        <span key={i} className={i < value ? 'jrpg-seg jrpg-seg--on' : 'jrpg-seg'} />
      ))}
    </div>
  )
}

export function AbilityScoreCard({ ability }: AbilityScoreCardProps) {
  const tier = rankTier(ability.tierIndex)
  const beyondMeasure = ability.unmeasurable === true
  const frameClass = beyondMeasure
    ? 'jrpg-card--unmeasurable beyond-measure-card'
    : `${tier.className} ${TIER_MODIFIER[ability.tierIndex] ?? ''}`

  return (
    <article className={`jrpg-card ${frameClass}`}>
      {ability.partial === true && <span className="jrpg-ribbon">Partial</span>}

      <div className="jrpg-card__head">
        <h3 className="jrpg-card__code font-pixel">{ability.ability}</h3>
        {beyondMeasure ? (
          <span
            className="jrpg-card__value font-pixel"
            aria-label="beyond measure"
            title="Beyond GitHub's measurement limit"
          >
            ∞
          </span>
        ) : (
          <span className="jrpg-card__value font-pixel">{ability.value}</span>
        )}
      </div>

      <Meter value={beyondMeasure ? SEGMENTS : ability.value} />

      <p className="jrpg-card__explain">{ability.explanation}</p>

      <div className="jrpg-card__foot">
        <span className="jrpg-card__metric font-pixel">{ability.drivingMetric}</span>
        {beyondMeasure ? (
          <span className="jrpg-gem beyond-measure">Beyond Measure</span>
        ) : ability.eternal === true ? (
          <span className="jrpg-gem beyond-measure" title="Streak runs past GitHub's one-year window">
            ∞ Eternal
          </span>
        ) : (
          <span className={`jrpg-gem ${tier.className}`}>{tier.name}</span>
        )}
      </div>
    </article>
  )
}
