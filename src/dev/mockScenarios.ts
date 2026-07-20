// DEV-ONLY mock data service. Lets you preview every result type the app can render
// without a backend. This module is reached ONLY behind `import.meta.env.DEV` guards
// (see src/api/client.ts and src/pages/HomePage.tsx), so it - and all of this fake
// data - is tree-shaken out of the production bundle. `scripts/check-bundle.sh` fails
// the build if the `@mock:` routing sentinel ever leaks into `dist/`.
//
// Each scenario returns a RAW wire body (or throws an ApiError), so it flows through
// the exact same client → shape-guard → render path as real data.

import { ApiError, type ApiErrorKind } from '../api/client'

const OCTOCAT = 'https://avatars.githubusercontent.com/u/583231?v=4'

const BOUNDS = [3, 8, 11, 14, 17, 20]
const tierOf = (v: number) => BOUNDS.reduce((tier, bound, i) => (v >= bound ? i : tier), 0)

interface RawAbility {
  ability: string
  value: number
  drivingMetric: string
  explanation: string
  tierIndex: number
  unmeasurable?: boolean
  partial?: boolean
  eternal?: boolean
  components?: { metric: string; value: number; tierValueThresholds: number[] }[]
}

function ab(
  ability: string,
  value: number,
  drivingMetric: string,
  explanation: string,
  extra?: {
    unmeasurable?: boolean
    partial?: boolean
    eternal?: boolean
    components?: { metric: string; value: number; tierValueThresholds: number[] }[]
  },
): RawAbility {
  return { ability, value, drivingMetric, explanation, tierIndex: tierOf(value), ...extra }
}

let nextId = 1000
function sheet(
  login: string,
  characterClass: string,
  level: number,
  abilities: RawAbility[],
  bio: string | null = null,
  avatarUrl = OCTOCAT,
): unknown {
  // Overall rank = tier of the highest MEASURABLE ability (the class-defining one, FR-051).
  const overallRank = Math.max(...abilities.filter((a) => !a.unmeasurable).map((a) => a.tierIndex))
  return {
    accountId: nextId++,
    login,
    avatarUrl,
    abilities,
    class: characterClass,
    level,
    overallRank,
    calibrationVersion: 'v0-uncalibrated',
    rankVersion: 'v0',
    bio,
  }
}

/** Success-body scenarios, keyed by scenario id. */
const SHEETS: Record<string, unknown> = {
  typical: sheet('octocat', 'Bard', 12, [
    ab('STR', 12, 'Contributions', '900 contributions in the last year.'),
    ab('DEX', 9, 'DistinctLanguages', '4 distinct primary languages used.'),
    ab('CON', 14, 'AccountAgeDays', '2,900 days on GitHub with a 30-day longest streak.'),
    ab('INT', 15, 'StarsTop100', '1,200 stars across the top 100 starred repos.'),
    ab('WIS', 11, 'Engagement', '80 pull requests plus 140 reviews and issues in the last year.'),
    ab('CHA', 18, 'Followers', '9,000 followers.'),
  ], 'Professional cat. Herder of octopodes. Open-source, always.'),
  zero: sheet('freshspawn', 'Wizard', 1, [
    ab('STR', 3, 'Contributions', '0 contributions in the last year.'),
    ab('DEX', 3, 'DistinctLanguages', '0 distinct primary languages used.'),
    ab('CON', 3, 'AccountAgeDays', '2 days on GitHub with a 0-day longest streak.'),
    ab('INT', 3, 'StarsTop100', '0 stars across the top 100 starred repos.'),
    ab('WIS', 3, 'Engagement', '0 pull requests plus 0 reviews and issues in the last year.'),
    ab('CHA', 3, 'Followers', '0 followers.'),
  ]),
  maxed: sheet('legend', 'Wizard', 20, [
    ab('STR', 20, 'Contributions', '10,000+ contributions in the last year.'),
    ab('DEX', 20, 'DistinctLanguages', '15 distinct primary languages used.'),
    ab('CON', 20, 'AccountAgeDays', '5,475 days on GitHub with a 365-day longest streak.'),
    ab('INT', 20, 'StarsTop100', '50,000 stars across the top 100 starred repos.'),
    ab('WIS', 20, 'Engagement', '2,500 pull requests plus 2,500 reviews and issues in the last year.'),
    ab('CHA', 20, 'Followers', '25,000 followers.'),
  ], 'Ascended. Contributions are less a habit than a lifestyle.'),
  fighter: sheet('committer', 'Fighter', 15, [
    ab('STR', 19, 'Contributions', '6,200 contributions in the last year.'),
    ab('DEX', 12, 'DistinctLanguages', '5 distinct primary languages used.'),
    ab('CON', 14, 'AccountAgeDays', '3,100 days on GitHub with a 90-day longest streak.'),
    ab('INT', 11, 'StarsTop100', '300 stars across the top 100 starred repos.'),
    ab('WIS', 13, 'Engagement', '210 pull requests plus 260 reviews and issues in the last year.'),
    ab('CHA', 10, 'Followers', '120 followers.'),
  ]),
  rogue: sheet('polyglot', 'Rogue', 13, [
    ab('STR', 12, 'Contributions', '900 contributions in the last year.'),
    ab('DEX', 19, 'DistinctLanguages', '13 distinct primary languages used.'),
    ab('CON', 12, 'AccountAgeDays', '2,400 days on GitHub with a 20-day longest streak.'),
    ab('INT', 13, 'StarsTop100', '640 stars across the top 100 starred repos.'),
    ab('WIS', 10, 'Engagement', '60 pull requests plus 90 reviews and issues in the last year.'),
    ab('CHA', 11, 'Followers', '260 followers.'),
  ]),
  barbarian: sheet('veteran', 'Barbarian', 14, [
    ab('STR', 13, 'Contributions', '1,100 contributions in the last year.'),
    ab('DEX', 11, 'DistinctLanguages', '5 distinct primary languages used.'),
    ab('CON', 19, 'AccountAgeDays', '5,200 days on GitHub with a 300-day longest streak.'),
    ab('INT', 12, 'StarsTop100', '420 stars across the top 100 starred repos.'),
    ab('WIS', 10, 'Engagement', '70 pull requests plus 110 reviews and issues in the last year.'),
    ab('CHA', 12, 'Followers', '380 followers.'),
  ]),
  wizard: sheet('stargazer', 'Wizard', 16, [
    ab('STR', 13, 'Contributions', '1,300 contributions in the last year.'),
    ab('DEX', 12, 'DistinctLanguages', '6 distinct primary languages used.'),
    ab('CON', 14, 'AccountAgeDays', '3,300 days on GitHub with a 60-day longest streak.'),
    ab('INT', 20, 'StarsTop100', '48,000 stars across the top 100 starred repos.'),
    ab('WIS', 12, 'Engagement', '140 pull requests plus 190 reviews and issues in the last year.'),
    ab('CHA', 16, 'Followers', '4,500 followers.'),
  ]),
  cleric: sheet('reviewer', 'Cleric', 14, [
    ab('STR', 12, 'Contributions', '950 contributions in the last year.'),
    ab('DEX', 11, 'DistinctLanguages', '5 distinct primary languages used.'),
    ab('CON', 13, 'AccountAgeDays', '2,700 days on GitHub with a 40-day longest streak.'),
    ab('INT', 12, 'StarsTop100', '500 stars across the top 100 starred repos.'),
    ab('WIS', 19, 'Engagement', '1,400 pull requests plus 1,900 reviews and issues in the last year.'),
    ab('CHA', 13, 'Followers', '700 followers.'),
  ]),
  bard: sheet('influencer', 'Bard', 13, [
    ab('STR', 11, 'Contributions', '600 contributions in the last year.'),
    ab('DEX', 10, 'DistinctLanguages', '4 distinct primary languages used.'),
    ab('CON', 12, 'AccountAgeDays', '2,500 days on GitHub with a 25-day longest streak.'),
    ab('INT', 15, 'StarsTop100', '1,600 stars across the top 100 starred repos.'),
    ab('WIS', 10, 'Engagement', '55 pull requests plus 85 reviews and issues in the last year.'),
    ab('CHA', 20, 'Followers', '31,000 followers.'),
  ]),
  unmeasurable: sheet('bagder', 'Barbarian', 19, [
    ab('STR', 19, 'Contributions', '5,000 contributions in the last year.'),
    ab('DEX', 16, 'DistinctLanguages', '9 distinct primary languages used.'),
    ab('CON', 20, 'AccountAgeDays', "5,000 days on GitHub; the contribution streak is beyond GitHub's measurement limit, so Constitution is from account age alone.", { partial: true }),
    ab('INT', 17, 'StarsTop100', '20,000 stars across the top 100 starred repos.'),
    ab('WIS', 3, 'Engagement', "Pull requests, reviews, and issues are beyond GitHub's measurement limit for this account.", { unmeasurable: true }),
    ab('CHA', 18, 'Followers', '18,000 followers.'),
  ], 'I make things talk over networks. curl, mostly.'),
  eternal: sheet('streaker', 'Barbarian', 15, [
    ab('STR', 16, 'Contributions', '3,000 contributions in the last year.'),
    ab('DEX', 12, 'DistinctLanguages', '6 distinct primary languages used.'),
    ab('CON', 20, 'AccountAgeDays', "A contribution streak that fills the entire year, so its true length runs past GitHub's one-year window.", {
      eternal: true,
      components: [
        { metric: 'AccountAgeDays', value: 2600, tierValueThresholds: [0, 16, 106, 684, 4424, 28578] },
        { metric: 'LongestStreakDays', value: 365, tierValueThresholds: [0, 5, 15, 47, 141, 424] },
      ],
    }),
    ab('INT', 13, 'StarsTop100', '900 stars across the top 100 starred repos.'),
    ab('WIS', 12, 'Engagement', '150 pull requests plus 200 reviews and issues in the last year.'),
    ab('CHA', 13, 'Followers', '600 followers.'),
  ], 'Never breaks the chain.'),
}

/** A body that intentionally fails the FE-5 shape guard (to preview the malformed path). */
const MALFORMED_BODY = { login: 'oops', abilities: 'not-an-array', level: '???' }

export interface Scenario {
  readonly key: string
  readonly label: string
  readonly group: 'Characters' | 'States & errors'
}

export const SCENARIOS: readonly Scenario[] = [
  { key: 'typical', label: 'Typical developer (Bard)', group: 'Characters' },
  { key: 'zero', label: 'Zero activity - dignified Level 1', group: 'Characters' },
  { key: 'maxed', label: 'Maxed out (all 20, Mythic)', group: 'Characters' },
  { key: 'fighter', label: 'Fighter (STR)', group: 'Characters' },
  { key: 'rogue', label: 'Rogue (DEX)', group: 'Characters' },
  { key: 'barbarian', label: 'Barbarian (CON)', group: 'Characters' },
  { key: 'wizard', label: 'Wizard (INT)', group: 'Characters' },
  { key: 'cleric', label: 'Cleric (WIS)', group: 'Characters' },
  { key: 'bard', label: 'Bard (CHA)', group: 'Characters' },
  { key: 'unmeasurable', label: 'Mega-account: beyond measure + partial', group: 'Characters' },
  { key: 'eternal', label: 'Eternal streak (365-day chain)', group: 'Characters' },
  { key: 'loading', label: 'Loading (spinner)', group: 'States & errors' },
  { key: 'not-found', label: 'Not found (404)', group: 'States & errors' },
  { key: 'unavailable', label: 'GitHub unavailable (503)', group: 'States & errors' },
  { key: 'server-error', label: 'Server error (500)', group: 'States & errors' },
  { key: 'network', label: 'Network failure', group: 'States & errors' },
  { key: 'malformed', label: 'Malformed response', group: 'States & errors' },
]

const LATENCY_MS = 450

const settle = <T>(value: T): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(value), LATENCY_MS))

const fail = (kind: ApiErrorKind, message: string, status: number | null = null): Promise<never> =>
  new Promise((_, reject) => setTimeout(() => reject(new ApiError(kind, message, status)), LATENCY_MS))

/**
 * Resolve a scenario key to a raw body / thrown ApiError / perpetual pending - mimicking
 * exactly what {@link import('../api/client').requestCharacter} returns for real data.
 */
export function resolveMock(key: string): Promise<unknown> {
  if (key in SHEETS) return settle(SHEETS[key])

  switch (key) {
    case 'malformed':
      return settle(MALFORMED_BODY)
    case 'loading':
      return new Promise<never>(() => {}) // never settles - shows the loading state
    case 'not-found':
      return fail('not_found', 'mock: no such user', 404)
    case 'unavailable':
      return fail('unavailable', 'mock: GitHub unavailable', 503)
    case 'server-error':
      return fail('server', 'mock: server error', 500)
    case 'network':
      return fail('network', 'mock: network failure')
    default:
      return fail('not_found', `mock: unknown scenario "${key}"`, 404)
  }
}
