import type { CharacterSheet } from '../api/model'

/** A showcase sheet whose six stats span every tier (0..5) so the rating glows all show. */
export const GALLERY_SHEET: CharacterSheet = {
  accountId: 583231,
  login: 'octocat',
  avatarUrl: 'https://avatars.githubusercontent.com/u/583231?v=4',
  abilities: [
    { ability: 'STR', value: 8, drivingMetric: 'Contributions', explanation: '120 contributions in the last year.', tierIndex: 1 },
    { ability: 'DEX', value: 12, drivingMetric: 'DistinctLanguages', explanation: '6 distinct primary languages used.', tierIndex: 2 },
    { ability: 'CON', value: 15, drivingMetric: 'AccountAgeDays', explanation: '4,200 days on GitHub with a 40-day longest streak.', tierIndex: 3 },
    { ability: 'INT', value: 18, drivingMetric: 'StarsTop100', explanation: '9,800 stars across the top 100 starred repos.', tierIndex: 4 },
    { ability: 'WIS', value: 20, drivingMetric: 'Engagement', explanation: '1,900 pull requests, reviews and issues in the last year.', tierIndex: 5 },
    { ability: 'CHA', value: 6, drivingMetric: 'Followers', explanation: '48 followers.', tierIndex: 0 },
  ],
  class: 'Cleric',
  level: 14,
  overallRank: 5,
  calibrationVersion: 'v1-pilot',
  rankVersion: 'v0',
}
