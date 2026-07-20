import { ApiError } from './client'
import { parseCharacterSheet } from './guard'

const validDto = {
  accountId: '583231', // arrives as a string (STJ) - must coerce
  login: 'octocat',
  avatarUrl: 'https://avatars.githubusercontent.com/u/583231',
  abilities: [
    {
      ability: 'INT',
      value: 17,
      drivingMetric: 'StarsTop100',
      explanation: '12,400 stars across top repos',
      tierIndex: '5', // string int
    },
    {
      ability: 'STR',
      value: '9', // string int
      drivingMetric: 'Contributions',
      explanation: '900 contributions',
      tierIndex: 2,
    },
  ],
  class: 'Wizard',
  level: 7,
  overallRank: '5',
  calibrationVersion: 'v0-uncalibrated',
  rankVersion: 'v0',
}

describe('parseCharacterSheet (FE-5, SEC-021)', () => {
  it('accepts a valid sheet and coerces number|string ints to numbers', () => {
    const sheet = parseCharacterSheet(validDto)
    expect(sheet.accountId).toBe(583231)
    expect(sheet.overallRank).toBe(5)
    expect(sheet.level).toBe(7)
    expect(sheet.class).toBe('Wizard')
    expect(typeof sheet.accountId).toBe('number')
    expect(sheet.abilities).toHaveLength(2)
    expect(sheet.abilities[0]).toMatchObject({ ability: 'INT', value: 17, tierIndex: 5 })
    expect(sheet.abilities[1]?.value).toBe(9)
    expect(typeof sheet.abilities[0]?.tierIndex).toBe('number')
  })

  it('throws a malformed ApiError (never a crash) on a non-object body', () => {
    for (const bad of [null, undefined, 42, 'x', [], true]) {
      const err = (() => {
        try {
          parseCharacterSheet(bad)
        } catch (e) {
          return e
        }
      })()
      expect(err).toBeInstanceOf(ApiError)
      expect((err as ApiError).kind).toBe('malformed')
    }
  })

  it('throws on a missing required field', () => {
    const { level: _level, ...missingLevel } = validDto
    expect(() => parseCharacterSheet(missingLevel)).toThrow(/unexpected format/i)
  })

  it('throws on wrong-typed fields', () => {
    expect(() => parseCharacterSheet({ ...validDto, login: 123 })).toThrow(ApiError)
    expect(() => parseCharacterSheet({ ...validDto, abilities: 'nope' })).toThrow(ApiError)
    expect(() => parseCharacterSheet({ ...validDto, accountId: 'not-a-number' })).toThrow(ApiError)
    expect(() => parseCharacterSheet({ ...validDto, accountId: 1.5 })).toThrow(ApiError)
  })

  it('parses the optional unmeasurable/partial flags, defaulting absent ones to false (FR-017/018)', () => {
    const sheet = parseCharacterSheet({
      ...validDto,
      abilities: [
        { ability: 'WIS', value: 3, drivingMetric: 'Engagement', explanation: 'beyond measure', tierIndex: 0, unmeasurable: true },
        { ability: 'CON', value: 18, drivingMetric: 'AccountAgeDays', explanation: 'eternal', tierIndex: 4, eternal: true },
      ],
    })
    expect(sheet.abilities[0]).toMatchObject({ unmeasurable: true, partial: false, eternal: false })
    expect(sheet.abilities[1]).toMatchObject({ unmeasurable: false, partial: false, eternal: true })
  })

  it('rejects a non-boolean unmeasurable flag (SEC-021)', () => {
    expect(() =>
      parseCharacterSheet({
        ...validDto,
        abilities: [{ ability: 'WIS', value: 3, drivingMetric: 'E', explanation: 'x', tierIndex: 0, unmeasurable: 'yes' }],
      }),
    ).toThrow(ApiError)
  })

  it('throws when any ability element is malformed', () => {
    expect(() =>
      parseCharacterSheet({ ...validDto, abilities: [{ ability: 'INT' }] }),
    ).toThrow(ApiError)
    expect(() =>
      parseCharacterSheet({ ...validDto, abilities: [null] }),
    ).toThrow(ApiError)
  })

  it('coerces the optional tierValueThresholds array, absent ⇒ undefined (FR-030)', () => {
    const sheet = parseCharacterSheet({
      ...validDto,
      abilities: [
        { ability: 'STR', value: 12, drivingMetric: 'Contributions', explanation: 'x', tierIndex: 2, tierValueThresholds: [0, '100', 260, 600, 1900, '10500'] },
        { ability: 'CON', value: 14, drivingMetric: 'AccountAgeDays', explanation: 'x', tierIndex: 3 },
      ],
    })
    expect(sheet.abilities[0]?.tierValueThresholds).toEqual([0, 100, 260, 600, 1900, 10500])
    expect(sheet.abilities[1]?.tierValueThresholds).toBeUndefined()
  })

  it('parses the optional bio: a string stays, absent/null ⇒ null', () => {
    expect(parseCharacterSheet({ ...validDto, bio: 'Ships code.' }).bio).toBe('Ships code.')
    expect(parseCharacterSheet({ ...validDto, bio: null }).bio).toBeNull()
    expect(parseCharacterSheet(validDto).bio).toBeNull() // absent
  })

  it('rejects a non-string bio (SEC-021)', () => {
    expect(() => parseCharacterSheet({ ...validDto, bio: 42 })).toThrow(ApiError)
    expect(() => parseCharacterSheet({ ...validDto, bio: { text: 'x' } })).toThrow(ApiError)
  })

  it('parses a blended ability\'s components, coercing string ints (FR-030)', () => {
    const sheet = parseCharacterSheet({
      ...validDto,
      abilities: [
        {
          ability: 'CON', value: 14, drivingMetric: 'AccountAgeDays', explanation: 'x', tierIndex: 3,
          components: [
            { metric: 'AccountAgeDays', value: '2920', tierValueThresholds: [0, 16, '106', 684, 4424, 28578] },
            { metric: 'LongestStreakDays', value: 30, tierValueThresholds: [0, 5, 15, 47, 141, 424] },
          ],
        },
      ],
    })
    expect(sheet.abilities[0]?.components).toHaveLength(2)
    expect(sheet.abilities[0]?.components?.[0]).toEqual({
      metric: 'AccountAgeDays', value: 2920, tierValueThresholds: [0, 16, 106, 684, 4424, 28578],
    })
  })

  it('rejects a malformed component (missing bands or non-integer value) (SEC-021)', () => {
    expect(() =>
      parseCharacterSheet({
        ...validDto,
        abilities: [{ ability: 'CON', value: 14, drivingMetric: 'AccountAgeDays', explanation: 'x', tierIndex: 3, components: [{ metric: 'AccountAgeDays', value: 'nope' }] }],
      }),
    ).toThrow(ApiError)
  })

  it('rejects a malformed tierValueThresholds: non-array or non-integer element (SEC-021)', () => {
    expect(() =>
      parseCharacterSheet({
        ...validDto,
        abilities: [{ ability: 'STR', value: 12, drivingMetric: 'C', explanation: 'x', tierIndex: 2, tierValueThresholds: 'nope' }],
      }),
    ).toThrow(ApiError)
    expect(() =>
      parseCharacterSheet({
        ...validDto,
        abilities: [{ ability: 'STR', value: 12, drivingMetric: 'C', explanation: 'x', tierIndex: 2, tierValueThresholds: [0, 1.5] }],
      }),
    ).toThrow(ApiError)
  })
})
