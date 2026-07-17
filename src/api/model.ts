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
