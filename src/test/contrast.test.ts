// WCAG AA contrast is verified numerically here because jsdom has no layout engine
// and cannot compute rendered colours (so axe's color-contrast rule is disabled in
// the a11y test). These hexes MUST match the crypt theme (rankTheme.css / index.css).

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
const TIER_ACCENTS = ['#57534e', '#3f6e4a', '#1d5d80', '#6b21c8', '#b45309', '#b41e2e']

// Crypt palette (index.css)
const CAVERN = '#0b0b0f' // page background (cavern black)
const SLAB = '#1d1d27' // raised stone slab / card background
const BONE = '#e8e0cf' // body ink (bone / parchment)
const BONE_DIM = '#b3ac9d' // secondary ink
const EMBER = '#ff7a1a' // primary CTA (torch ember)
const INK_ON_EMBER = '#140d05' // dark text on the ember CTA

describe('WCAG AA contrast (FE-14, FR-054)', () => {
  it('white gem text clears 4.5:1 on every tier accent', () => {
    for (const accent of TIER_ACCENTS) {
      expect(contrastRatio(WHITE, accent)).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('bone ink and secondary ink clear 4.5:1 on the stone slab', () => {
    for (const ink of [BONE, BONE_DIM]) {
      expect(contrastRatio(ink, SLAB)).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('CTA text clears 4.5:1 on the ember button', () => {
    expect(contrastRatio(INK_ON_EMBER, EMBER)).toBeGreaterThanOrEqual(4.5)
  })

  it('bone heading text clears 4.5:1 on the cavern background', () => {
    expect(contrastRatio(BONE, CAVERN)).toBeGreaterThanOrEqual(4.5)
  })
})
