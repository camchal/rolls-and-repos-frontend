import type { CharacterSheet } from '../api/model'

/** A fully-populated, self-consistent normalized sheet for component tests. */
export const sampleSheet: CharacterSheet = {
  accountId: 583231,
  login: 'octocat',
  avatarUrl: 'https://avatars.githubusercontent.com/u/583231?v=4',
  abilities: [
    { ability: 'STR', value: 12, drivingMetric: 'Contributions', explanation: '900 contributions in the last year', tierIndex: 2, tierValueThresholds: [0, 100, 260, 600, 1900, 10500] },
    { ability: 'DEX', value: 9, drivingMetric: 'Languages', explanation: '4 primary languages', tierIndex: 1, tierValueThresholds: [0, 2, 5, 11, 21, 44] },
    { ability: 'CON', value: 14, drivingMetric: 'AccountAgeDays', explanation: '8 years, 30-day streak', tierIndex: 3, components: [ // blend: per-ingredient bands
      { metric: 'AccountAgeDays', value: 2920, tierValueThresholds: [0, 16, 106, 684, 4424, 28578] },
      { metric: 'LongestStreakDays', value: 30, tierValueThresholds: [0, 5, 15, 47, 141, 424] },
    ] },
    { ability: 'INT', value: 17, drivingMetric: 'StarsTop100', explanation: '12,400 stars across top repos', tierIndex: 4, tierValueThresholds: [0, 4, 11, 28, 78, 250] },
    { ability: 'WIS', value: 11, drivingMetric: 'ReviewsIssues', explanation: '320 PRs, reviews and issues', tierIndex: 2, tierValueThresholds: [0, 30, 90, 260, 800, 2100] },
    { ability: 'CHA', value: 20, drivingMetric: 'Followers', explanation: '9,000 followers', tierIndex: 5, tierValueThresholds: [0, 2, 5, 12, 34, 110] },
  ],
  class: 'Bard', // highest ability is CHA(20) → Bard
  level: 12,
  overallRank: 5, // tier of the highest ability (CHA)
  calibrationVersion: 'v0-uncalibrated',
  rankVersion: 'v0',
  bio: 'Professional cat. Herder of octopodes.',
}

/**
 * A hyper-active "mega-account" sheet (FR-017/018): WIS is beyond measure (unmeasurable)
 * and CON is partial (account age alone). Mirrors the backend's mega-account golden fixture.
 */
export const unmeasurableSheet: CharacterSheet = {
  accountId: 772,
  login: 'bagder',
  avatarUrl: 'https://avatars.githubusercontent.com/u/772?v=4',
  abilities: [
    { ability: 'STR', value: 19, drivingMetric: 'Contributions', explanation: '5,000 contributions in the last year.', tierIndex: 4 },
    { ability: 'DEX', value: 19, drivingMetric: 'DistinctLanguages', explanation: '12 distinct primary languages used.', tierIndex: 4 },
    { ability: 'CON', value: 20, drivingMetric: 'AccountAgeDays', explanation: "5,000 days on GitHub; the contribution streak is beyond GitHub's measurement limit, so Constitution is from account age alone.", tierIndex: 5, partial: true, components: [ // partial: age only, no streak
      { metric: 'AccountAgeDays', value: 5000, tierValueThresholds: [0, 16, 106, 684, 4424, 28578] },
    ] },
    { ability: 'INT', value: 20, drivingMetric: 'StarsTop100', explanation: '45,000 stars across the top 100 starred repos.', tierIndex: 5 },
    { ability: 'WIS', value: 3, drivingMetric: 'Engagement', explanation: "Pull requests, reviews, and issues are beyond GitHub's measurement limit for this account.", tierIndex: 0, unmeasurable: true },
    { ability: 'CHA', value: 20, drivingMetric: 'Followers', explanation: '22,000 followers.', tierIndex: 5 },
  ],
  class: 'Wizard', // WIS is excluded; highest measurable is INT(20) → Wizard
  level: 19,
  overallRank: 5,
  calibrationVersion: 'v0-uncalibrated',
  rankVersion: 'v0',
  bio: null, // no bio → exercises the "No bio found: maybe one day.." empty state
}
