// FE-5 - runtime shape guard for the 200 body (SEC-021, FR-040).
//
// GitHub's data is untrusted upstream and the network is hostile; a 200 with the
// wrong shape must degrade to a friendly error, never a render crash. This guard
// validates every field, coerces the number|string integers into numbers, and
// throws ApiError('malformed') on any deviation - the hook maps that to a message.

import { ApiError } from './client'
import type { AbilityComponent, AbilityScore, CharacterSheet } from './model'

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

/** Contract integer grammar (matches the OpenAPI `pattern` on int fields). */
const INT_STRING = /^-?(?:0|[1-9]\d*)$/

/** Accept a JSON integer whether it arrived as a number or a numeric string. */
function toInt(v: unknown): number | null {
  if (typeof v === 'number') return Number.isSafeInteger(v) ? v : null
  if (typeof v === 'string' && INT_STRING.test(v)) {
    const n = Number(v)
    return Number.isSafeInteger(n) ? n : null
  }
  return null
}

function toStr(v: unknown): string | null {
  return typeof v === 'string' ? v : null
}

/** An optional additive string: absent/null ⇒ null; a string ⇒ itself; any other type is malformed. */
function toOptionalStr(v: unknown): string | null {
  if (v === undefined || v === null) return null
  if (typeof v === 'string') return v
  return malformed()
}

/** An optional additive boolean flag: absent ⇒ false; a boolean ⇒ itself; any other type is malformed. */
function toOptionalBool(v: unknown): boolean {
  if (v === undefined || v === null) return false
  if (typeof v === 'boolean') return v
  return malformed()
}

/** An optional additive array of contract integers: absent/null ⇒ undefined; otherwise every
 *  element must coerce, else the whole body is malformed. */
function toOptionalIntArray(v: unknown): number[] | undefined {
  if (v === undefined || v === null) return undefined
  if (!Array.isArray(v)) return malformed()
  const out = v.map(toInt)
  if (out.some((n) => n === null)) return malformed()
  return out as number[]
}

function malformed(): never {
  throw new ApiError('malformed', 'The character sheet was in an unexpected format.')
}

/** An optional additive array of blended-ability ingredients: absent/null ⇒ undefined;
 *  otherwise every entry must have a metric, an integer value, and an integer band array. */
function toOptionalComponents(v: unknown): AbilityComponent[] | undefined {
  if (v === undefined || v === null) return undefined
  if (!Array.isArray(v)) return malformed()
  return v.map((raw) => {
    if (!isObject(raw)) malformed()
    const metric = toStr(raw.metric)
    const value = toInt(raw.value)
    const thresholds = toOptionalIntArray(raw.tierValueThresholds)
    if (metric === null || value === null || thresholds === undefined) malformed()
    return { metric, value, tierValueThresholds: thresholds }
  })
}

function parseAbility(v: unknown): AbilityScore {
  if (!isObject(v)) malformed()
  const ability = toStr(v.ability)
  const value = toInt(v.value)
  const drivingMetric = toStr(v.drivingMetric)
  const explanation = toStr(v.explanation)
  const tierIndex = toInt(v.tierIndex)
  const unmeasurable = toOptionalBool(v.unmeasurable)
  const partial = toOptionalBool(v.partial)
  const eternal = toOptionalBool(v.eternal)
  const tierValueThresholds = toOptionalIntArray(v.tierValueThresholds)
  const components = toOptionalComponents(v.components)
  if (
    ability === null ||
    value === null ||
    drivingMetric === null ||
    explanation === null ||
    tierIndex === null
  ) {
    malformed()
  }
  return {
    ability,
    value,
    drivingMetric,
    explanation,
    tierIndex,
    unmeasurable,
    partial,
    eternal,
    tierValueThresholds,
    components,
  }
}

/**
 * Validate and normalize an untrusted API body into a {@link CharacterSheet}.
 * Throws {@link ApiError} of kind `malformed` on any shape deviation.
 */
export function parseCharacterSheet(data: unknown): CharacterSheet {
  if (!isObject(data)) malformed()

  const accountId = toInt(data.accountId)
  const login = toStr(data.login)
  const avatarUrl = toStr(data.avatarUrl)
  const characterClass = toStr(data.class)
  const level = toInt(data.level)
  const overallRank = toInt(data.overallRank)
  const calibrationVersion = toStr(data.calibrationVersion)
  const rankVersion = toStr(data.rankVersion)
  const bio = toOptionalStr(data.bio)
  const rawAbilities = data.abilities

  if (
    accountId === null ||
    login === null ||
    avatarUrl === null ||
    characterClass === null ||
    level === null ||
    overallRank === null ||
    calibrationVersion === null ||
    rankVersion === null ||
    !Array.isArray(rawAbilities)
  ) {
    malformed()
  }

  return {
    accountId,
    login,
    avatarUrl,
    abilities: rawAbilities.map(parseAbility),
    class: characterClass,
    level,
    overallRank,
    calibrationVersion,
    rankVersion,
    bio,
  }
}
