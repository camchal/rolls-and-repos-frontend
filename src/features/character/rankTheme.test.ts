import { RANK_TIERS, RANK_VERSION, rankTier } from './rankTheme'

// Mirrors RankThresholdTable.Default in the backend (rankVersion "v0"). If the
// backend changes its tier count, RANK_VERSION and RANK_TIERS must change with it.
const BACKEND_TIER_COUNT = 6

describe('rank-theme map (FE-8, ADR-0011)', () => {
  it('has exactly one tier per backend threshold bucket (FR-056)', () => {
    expect(RANK_TIERS).toHaveLength(BACKEND_TIER_COUNT)
    expect(RANK_VERSION).toBe('v0')
  })

  it('gives every tier a unique, non-empty name and class', () => {
    expect(new Set(RANK_TIERS.map((t) => t.name)).size).toBe(RANK_TIERS.length)
    expect(new Set(RANK_TIERS.map((t) => t.className)).size).toBe(RANK_TIERS.length)
    for (const [i, tier] of RANK_TIERS.entries()) {
      expect(tier.name.length).toBeGreaterThan(0)
      expect(tier.className).toContain(`rank-tier-${i}`)
    }
  })

  it('keeps the lowest tier dignified — no shaming label (FR-054)', () => {
    expect(RANK_TIERS[0]?.name).toBe('Common')
    const shaming = /(worst|loser|trash|weak|noob|fail|bad|bottom)/i
    for (const tier of RANK_TIERS) {
      expect(tier.name).not.toMatch(shaming)
    }
  })

  it('delivers colour only via classes, never inline style (SEC-018)', () => {
    for (const tier of RANK_TIERS) {
      // class tokens only — no style declaration would contain ':' or ';'
      expect(tier.className).not.toMatch(/[:;]/)
    }
  })

  it('clamps out-of-range and non-integer tierIndex without crashing', () => {
    expect(rankTier(0)).toBe(RANK_TIERS[0])
    expect(rankTier(5)).toBe(RANK_TIERS[5])
    expect(rankTier(-3)).toBe(RANK_TIERS[0]) // below range → lowest
    expect(rankTier(99)).toBe(RANK_TIERS[5]) // above range → highest
    expect(rankTier(2.9)).toBe(RANK_TIERS[2]) // floors
    expect(rankTier(Number.NaN)).toBe(RANK_TIERS[0])
  })
})
