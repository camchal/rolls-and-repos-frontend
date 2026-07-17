import type { CharacterSheet } from '../api/model'

/** A fully-populated, self-consistent normalized sheet for component tests. */
export const sampleSheet: CharacterSheet = {
  accountId: 583231,
  login: 'octocat',
  avatarUrl: 'https://avatars.githubusercontent.com/u/583231?v=4',
  abilities: [
    { ability: 'STR', value: 12, drivingMetric: 'Contributions', explanation: '900 contributions in the last year', tierIndex: 2 },
    { ability: 'DEX', value: 9, drivingMetric: 'Languages', explanation: '4 primary languages', tierIndex: 1 },
    { ability: 'CON', value: 14, drivingMetric: 'AgeAndStreak', explanation: '8 years, 30-day streak', tierIndex: 3 },
    { ability: 'INT', value: 17, drivingMetric: 'StarsTop100', explanation: '12,400 stars across top repos', tierIndex: 4 },
    { ability: 'WIS', value: 11, drivingMetric: 'ReviewsIssues', explanation: '320 PRs, reviews and issues', tierIndex: 2 },
    { ability: 'CHA', value: 20, drivingMetric: 'Followers', explanation: '9,000 followers', tierIndex: 5 },
  ],
  class: 'Bard', // highest ability is CHA(20) → Bard
  level: 12,
  overallRank: 5, // tier of the highest ability (CHA)
  calibrationVersion: 'v0-uncalibrated',
  rankVersion: 'v0',
}
