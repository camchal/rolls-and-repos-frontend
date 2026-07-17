// FE-10b — the click-to-expand tier range bar (FR-030). Shows the six rank tiers as a
// segmented bar with a marker on the tier this stat earned, and labels each chunk with
// the real GitHub numbers behind it (from the backend's tierValueThresholds). Pure
// presenter: the raw bands come from the wire; the tier colours read the rank-theme
// variables via rankTier().className. CON (a blend) and unmeasurable stats arrive without
// thresholds, so the bar shows the tier scale with a short note instead of raw numbers.

import type { AbilityScore } from '../../api/model'
import { rankTier } from './rankTheme'

// Readable nouns for the raw-number captions so a band like "100-250" says what it counts.
const METRIC_NOUNS: Record<string, string> = {
  Contributions: 'Contributions in the last year',
  DistinctLanguages: 'Distinct languages',
  StarsTop100: 'Stars across the top 100 repos',
  Engagement: 'PRs, reviews and issues (last year)',
  Followers: 'Followers',
  AccountAgeDays: 'Account age in days',
  LongestStreakDays: 'Longest streak in days',
}

function round1(x: number): string {
  return (Math.round(x * 10) / 10).toString()
}

/** Compact number for tight labels: 90, 2.4k, 14k, 1.2M. */
function compact(n: number): string {
  if (n < 1000) return String(n)
  if (n < 1_000_000) return `${round1(n / 1000)}k`
  return `${round1(n / 1_000_000)}M`
}

/** The raw band for tier i: [thresholds[i], thresholds[i+1] - 1]; the top tier is open-ended. */
function bandLabel(thresholds: number[], i: number): string {
  const low = thresholds[i]!
  if (i === thresholds.length - 1) return `${compact(low)}+`
  const high = thresholds[i + 1]! - 1
  return low >= high ? compact(low) : `${compact(low)}-${compact(high)}`
}

export function TierRangeBar({ id, ability }: { id: string; ability: AbilityScore }) {
  const thresholds = ability.tierValueThresholds
  const tierCount = thresholds?.length ?? 6
  const tiers = Array.from({ length: tierCount }, (_, i) => i)

  const caption = ability.unmeasurable
    ? 'Beyond measure. GitHub could not size this stat.'
    : thresholds
      ? (METRIC_NOUNS[ability.drivingMetric] ?? ability.drivingMetric)
      : 'Blends account age and streak.'

  return (
    <div id={id} className="hrl__range">
      <p className="hrl__range-caption">{caption}</p>
      <ol className="hrl__range-track">
        {tiers.map((i) => {
          const tier = rankTier(i)
          const current = !ability.unmeasurable && i === ability.tierIndex
          return (
            <li key={i} className={`hrl__range-seg ${tier.className}${current ? ' is-current' : ''}`}>
              {current ? (
                <span className="hrl__range-mark" aria-hidden="true">
                  &#9650;
                </span>
              ) : null}
              <span className="hrl__range-fill" aria-hidden="true" />
              <span className="hrl__range-cap">{thresholds ? bandLabel(thresholds, i) : tier.name}</span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
