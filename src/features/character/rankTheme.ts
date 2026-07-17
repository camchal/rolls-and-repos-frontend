// FE-8 — the rank-theme map: the single, sole source of rank UX (ADR-0011, FR-057).
//
// The backend emits only a numeric `tierIndex` + `rankVersion` (FR-052); every tier
// name and colour lives here. Colour is delivered via CSS classes (rankTheme.css),
// never inline style (SEC-018), so the CSP stays `style-src 'self'`.

export interface RankTier {
  readonly name: string
  /** CSS classes carrying this tier's look. No inline style is ever used. */
  readonly className: string
}

/**
 * Ordered tiers; array index == tierIndex. Its length MUST equal the backend's
 * rank-threshold table count — RankThresholdTable.Default.LowerBounds.Count = 6 for
 * rankVersion "v0" (FR-056). This is a cross-repo invariant: bumping the backend
 * table means bumping RANK_VERSION and this list together. rankTheme.test.ts locks
 * the length; the lowest tier stays dignified (FR-054).
 */
export const RANK_TIERS: readonly RankTier[] = [
  { name: 'Common', className: 'rank-tier rank-tier-0' },
  { name: 'Uncommon', className: 'rank-tier rank-tier-1' },
  { name: 'Rare', className: 'rank-tier rank-tier-2' },
  { name: 'Epic', className: 'rank-tier rank-tier-3' },
  { name: 'Legendary', className: 'rank-tier rank-tier-4' },
  { name: 'Mythic', className: 'rank-tier rank-tier-5' },
]

/** The backend rank-threshold table version this theme is built for. */
export const RANK_VERSION = 'v0'

/**
 * Resolve a tierIndex to its tier, clamping out-of-range or non-integer values so
 * the UI never crashes and degrades gracefully to the nearest valid tier.
 */
export function rankTier(tierIndex: number): RankTier {
  const last = RANK_TIERS.length - 1
  const floored = Number.isFinite(tierIndex) ? Math.floor(tierIndex) : 0
  const clamped = Math.min(Math.max(floored, 0), last)
  return RANK_TIERS[clamped] ?? RANK_TIERS[0]!
}
