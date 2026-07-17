// WCAG AA contrast is verified numerically here because jsdom has no layout engine
// and cannot compute rendered colours (so axe's color-contrast rule is disabled in
// the a11y test). These hexes MUST match the dark JRPG theme (rankTheme.css / index.css).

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
// tierIndex 0..5 → --rank-accent from rankTheme.css (gem backgrounds, white text)
const TIER_ACCENTS = ['#475569', '#15803d', '#1d4ed8', '#7e22ce', '#b45309', '#b91c1c']

// Dark JRPG palette (index.css)
const PANEL = '#1b2350' // window / card background
const GOLD = '#e8c15a' // class banner + trim
const INK = '#eef1ff' // body ink
const INK_DIM = '#aab3e6' // secondary ink
const CLASS_INK = '#1a1206' // dark text on the gold class banner

describe('WCAG AA contrast (FE-14, FR-054)', () => {
  it('white gem text clears 4.5:1 on every tier accent', () => {
    for (const accent of TIER_ACCENTS) {
      expect(contrastRatio(WHITE, accent)).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('body ink and secondary ink clear 4.5:1 on the dark panel', () => {
    for (const ink of [INK, INK_DIM]) {
      expect(contrastRatio(ink, PANEL)).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('class-banner text clears 4.5:1 on gold', () => {
    expect(contrastRatio(CLASS_INK, GOLD)).toBeGreaterThanOrEqual(4.5)
  })

  it('gold heading text clears 4.5:1 on the dark background', () => {
    expect(contrastRatio(GOLD, '#0a0f24')).toBeGreaterThanOrEqual(4.5)
  })
})
