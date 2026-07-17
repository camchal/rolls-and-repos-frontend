// FE-9 — renders one ability score with the metric that drove it (FR-030) and a
// tier-coloured accent from the rank-theme map (FE-8). Every subject-influenced
// string is an escaped JSX text node (SEC-015); no raw HTML sink exists.
//
// FR-017/018 — an ability GitHub could not measure (WIS on hyper-active accounts)
// is shown as ∞ / "Beyond Measure" rather than its sentinel value; an ability
// measured from a subset of its metrics (CON from account age alone) is marked
// "Partial". These are presentation of backend flags — still ZERO derivation.

import type { AbilityScore } from '../../api/model'
import { rankTier } from './rankTheme'

interface AbilityScoreCardProps {
  ability: AbilityScore
}

export function AbilityScoreCard({ ability }: AbilityScoreCardProps) {
  const tier = rankTier(ability.tierIndex)
  const beyondMeasure = ability.unmeasurable === true

  return (
    <article
      className={`flex flex-col gap-1 rounded border border-l-4 border-slate-200 bg-white p-3 ${
        beyondMeasure ? 'beyond-measure-card' : tier.className
      }`}
    >
      <div className="flex items-baseline justify-between">
        <h3 className="text-sm font-bold tracking-wide text-slate-700">
          {ability.ability}
        </h3>
        {beyondMeasure ? (
          <span
            className="text-2xl font-bold text-slate-900"
            aria-label="beyond measure"
            title="Beyond GitHub's measurement limit"
          >
            ∞
          </span>
        ) : (
          <span className="text-2xl font-bold tabular-nums text-slate-900">
            {ability.value}
          </span>
        )}
      </div>
      <p className="text-sm text-slate-700">{ability.explanation}</p>
      <p className="text-xs text-slate-500">
        Driven by: <span className="font-medium">{ability.drivingMetric}</span>
      </p>
      {beyondMeasure ? (
        <span className="mt-1 self-start rounded px-2 py-0.5 text-xs font-semibold beyond-measure">
          Beyond Measure
        </span>
      ) : (
        <span
          className={`mt-1 self-start rounded px-2 py-0.5 text-xs font-semibold rank-badge ${tier.className}`}
        >
          {tier.name}
        </span>
      )}
      {ability.partial === true && (
        <span className="text-xs italic text-slate-500">Partial measure</span>
      )}
    </article>
  )
}
