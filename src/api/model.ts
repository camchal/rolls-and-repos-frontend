// The normalized, UI-facing view of a character sheet.
//
// The wire DTO (src/api/types.ts, generated from the contract) types every integer
// as `number | string` because the backend's OpenAPI declares them as
// ["integer","string"] (System.Text.Json can serialize an int either way). The FE-5
// guard coerces those into real numbers so the components never branch on the wire
// representation. Field names mirror the contract (including `class`).

/** One ingredient of a blended ability (CON): its metric, the subject's raw value, and
 *  that metric's own per-tier lower bounds - so the UI draws a range bar per ingredient. */
export interface AbilityComponent {
  metric: string
  value: number
  tierValueThresholds: number[]
}

export interface AbilityScore {
  ability: string
  value: number
  drivingMetric: string
  explanation: string
  tierIndex: number
  /** Beyond measure (FR-017): GitHub could not measure this ability (WIS on hyper-active
   *  accounts). Rendered as ∞; `value`/`tierIndex` are safe sentinels to ignore. */
  unmeasurable?: boolean
  /** Measured from a subset of its metrics (FR-018): CON from account age alone. Still a
   *  real value, annotated as partial. */
  partial?: boolean
  /** Streak filled the 12-month window so its true length is unmeasurable (FR-019): CON
   *  takes it at max and is shown as an eternal streak. */
  eternal?: boolean
  /** Raw metric value at the lower bound of each rank tier (FR-030): the real GitHub
   *  numbers behind each tier band, for the click-to-expand range bar. Present only for
   *  single-metric abilities; absent for CON (a blend) and unmeasurable abilities. */
  tierValueThresholds?: number[]
  /** Per-ingredient breakdown for a blended ability (CON): account age + longest streak,
   *  each with its own value and tier bands, so the UI draws a range bar per ingredient
   *  instead of a bare scale (FR-030). Absent for single-metric and unmeasurable abilities. */
  components?: AbilityComponent[]
}

export interface CharacterSheet {
  accountId: number
  login: string
  avatarUrl: string
  abilities: AbilityScore[]
  class: string
  level: number
  overallRank: number
  calibrationVersion: string
  rankVersion: string
  /** The subject's GitHub bio, a display-only string, or `null` when they have none
   *  (the empty-state copy is chosen in the view). Rendered as escaped text (SEC-015). */
  bio: string | null
}
