// The normalized, UI-facing view of a character sheet.
//
// The wire DTO (src/api/types.ts, generated from the contract) types every integer
// as `number | string` because the backend's OpenAPI declares them as
// ["integer","string"] (System.Text.Json can serialize an int either way). The FE-5
// guard coerces those into real numbers so the components never branch on the wire
// representation. Field names mirror the contract (including `class`).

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
}
