// FE-10b - the click-to-expand tier range bar (FR-030). Shows the six rank tiers as a
// segmented bar with a marker on the tier this stat earned, and labels each chunk with
// the real GitHub numbers behind it (from the backend's tierValueThresholds). Pure
// presenter: the raw bands come from the wire; the tier colours read the rank-theme
// variables via rankTier().className.
//
// CON is a blend (account age + longest streak), so its averaged score has no single
// value→tier mapping. Instead the backend sends a `components` breakdown - each ingredient
// with its own value and bands - and we draw one range bar per ingredient. An unmeasurable
// stat has no real value, so it shows the bare tier scale with a short note.

import type { AbilityComponent, AbilityScore } from '../../api/model'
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

/** The tier a raw value earns, given the per-tier lower bounds (matches the backend). */
function tierOfValue(value: number, thresholds: number[]): number {
  let t = 0
  for (let i = 0; i < thresholds.length; i++) if (value >= thresholds[i]!) t = i
  return t
}

/**
 * One segmented tier track. `thresholds` present ⇒ label each chunk with its raw band;
 * absent ⇒ label with the tier name (the unmeasurable fallback). `currentTier < 0` ⇒ no
 * marker (the stat has no measured value to place).
 */
function RangeTrack({
  caption,
  thresholds,
  currentTier,
}: {
  caption: string
  thresholds?: number[]
  currentTier: number
}) {
  const tierCount = thresholds?.length ?? 6
  const tiers = Array.from({ length: tierCount }, (_, i) => i)
  return (
    <div className="crypt__range-group">
      <p className="crypt__range-caption">{caption}</p>
      <ol className="crypt__range-track">
        {tiers.map((i) => {
          const tier = rankTier(i)
          const current = i === currentTier
          return (
            <li key={i} className={`crypt__range-seg ${tier.className}${current ? ' is-current' : ''}`}>
              {current ? (
                <span className="crypt__range-mark" aria-hidden="true">
                  &#9650;
                </span>
              ) : null}
              <span className="crypt__range-fill" aria-hidden="true" />
              <span className="crypt__range-cap">{thresholds ? bandLabel(thresholds, i) : tier.name}</span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

function componentCaption(c: AbilityComponent): string {
  return METRIC_NOUNS[c.metric] ?? c.metric
}

export function TierRangeBar({ id, ability }: { id: string; ability: AbilityScore }) {
  // A blended ability (CON) breaks into one range bar per ingredient - account age and
  // longest streak - each with its own bands and its own marker (FR-030).
  if (ability.components && ability.components.length > 0) {
    return (
      <div id={id} className="crypt__range crypt__range--multi">
        {ability.components.map((c) => (
          <RangeTrack
            key={c.metric}
            caption={componentCaption(c)}
            thresholds={c.tierValueThresholds}
            currentTier={tierOfValue(c.value, c.tierValueThresholds)}
          />
        ))}
      </div>
    )
  }

  const thresholds = ability.tierValueThresholds
  const caption = ability.unmeasurable
    ? 'Beyond measure. GitHub could not size this stat.'
    : (METRIC_NOUNS[ability.drivingMetric] ?? ability.drivingMetric)

  return (
    <div id={id} className="crypt__range">
      <RangeTrack caption={caption} thresholds={thresholds} currentTier={ability.unmeasurable ? -1 : ability.tierIndex} />
    </div>
  )
}
