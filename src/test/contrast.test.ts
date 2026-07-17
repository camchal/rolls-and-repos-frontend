// WCAG AA contrast is verified numerically here because jsdom has no layout engine
// and cannot compute rendered colours (so axe's color-contrast rule is disabled in
// the a11y test). The tier accent hexes MUST match --rank-accent in rankTheme.css.

function relativeLuminance(hex: string): number {
  const n = parseInt(hex.replace('#', ''), 16)
  const channels = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!
}

function contrastRatio(a: string, b: string): number {
  const la = relativeLuminance(a)
  const lb = relativeLuminance(b)
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

const WHITE = '#ffffff'
// tierIndex 0..5 → --rank-accent from rankTheme.css
const TIER_ACCENTS = ['#475569', '#15803d', '#1d4ed8', '#7e22ce', '#b45309', '#b91c1c']

describe('WCAG AA contrast (FE-14, FR-054)', () => {
  it('white badge text clears 4.5:1 on every tier accent', () => {
    for (const accent of TIER_ACCENTS) {
      expect(contrastRatio(WHITE, accent)).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('body text colours clear 4.5:1 on white (slate-500/600/700)', () => {
    for (const text of ['#64748b', '#475569', '#334155']) {
      expect(contrastRatio(text, WHITE)).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('input borders clear the 3:1 non-text contrast bar (slate-500)', () => {
    expect(contrastRatio('#64748b', WHITE)).toBeGreaterThanOrEqual(3)
  })
})
