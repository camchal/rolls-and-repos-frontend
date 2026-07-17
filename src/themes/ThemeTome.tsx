import type { ThemeProps } from './types'
import './themeTome.css'
import { Avatar } from '../features/character/Avatar'
import { rankTier } from '../features/character/rankTheme'

// An illuminated fantasy spellbook page. Deep aubergine leather bound in a gilded
// gold frame with ornate corner flourishes. The six abilities are gem-set shield
// crests laid out around the page; each crest's gem fills and glows by tier via
// var(--rank-accent)/var(--rank-glow), set by rankTier(...).className. The login
// opens with an illuminated drop-cap, the class rides a ribbon banner, and the
// level is a Roman numeral pressed into a wax seal. All colour, clip-paths,
// filigree and animation live in themeTome.css — no inline style (SEC-018).

/** Render a positive integer as an uppercase Roman numeral (clamped/floored for safety). */
function toRoman(n: number): string {
  const value = Number.isFinite(n) ? Math.floor(n) : 0
  if (value <= 0) return '0'
  if (value > 3999) return String(value)
  const table: readonly [number, string][] = [
    [1000, 'M'],
    [900, 'CM'],
    [500, 'D'],
    [400, 'CD'],
    [100, 'C'],
    [90, 'XC'],
    [50, 'L'],
    [40, 'XL'],
    [10, 'X'],
    [9, 'IX'],
    [5, 'V'],
    [4, 'IV'],
    [1, 'I'],
  ]
  let remaining = value
  let out = ''
  for (const [amount, symbol] of table) {
    while (remaining >= amount) {
      out += symbol
      remaining -= amount
    }
  }
  return out
}

/** Overall rank rendered as a row of gilded stars filled to the rank. */
function RankStars({ rank }: { rank: number }) {
  const filled = Math.min(Math.max(Math.round(rank), 0), 5)
  return (
    <div className="tome-stars" role="img" aria-label={`Overall rank ${filled} of 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <span
          key={i}
          aria-hidden="true"
          className={i < filled ? 'tome-star tome-star--on' : 'tome-star'}
        >
          &#10022;
        </span>
      ))}
    </div>
  )
}

export function ThemeTome({ sheet }: ThemeProps) {
  const dropCap = sheet.login.trim().slice(0, 1).toUpperCase() || '?'
  const rest = sheet.login.trim().slice(1)

  return (
    <section className="tome" aria-label={`${sheet.login} spellbook page`}>
      <div className="tome-frame">
        <span className="tome-corner tome-corner--tl" aria-hidden="true" />
        <span className="tome-corner tome-corner--tr" aria-hidden="true" />
        <span className="tome-corner tome-corner--bl" aria-hidden="true" />
        <span className="tome-corner tome-corner--br" aria-hidden="true" />

        <header className="tome-header">
          {/* Portrait in a gilded medallion. */}
          <div className="tome-portrait">
            <div className="tome-portrait-ring">
              <Avatar avatarUrl={sheet.avatarUrl} login={sheet.login} />
            </div>
          </div>

          <div className="tome-titles">
            <h1 className="tome-login">
              <span className="tome-dropcap" aria-hidden="true">
                {dropCap}
              </span>
              <span className="tome-login-rest">{rest}</span>
              <span className="tome-login-sr">{sheet.login}</span>
            </h1>

            {/* Class on a ribbon banner. */}
            <div className="tome-ribbon">
              <span className="tome-ribbon-eyebrow">Class</span>
              <span className="tome-ribbon-name">{sheet.class}</span>
            </div>

            <div className="tome-meta">
              {/* Level as a Roman numeral pressed into a wax seal. */}
              <div className="tome-seal" aria-label={`Level ${sheet.level}`}>
                <span className="tome-seal-eyebrow" aria-hidden="true">
                  Lvl
                </span>
                <span className="tome-seal-numeral" aria-hidden="true">
                  {toRoman(sheet.level)}
                </span>
              </div>

              <div className="tome-rank">
                <span className="tome-rank-label">Overall Rank</span>
                <RankStars rank={sheet.overallRank} />
              </div>
            </div>
          </div>
        </header>

        <div className="tome-rule" aria-hidden="true">
          <span className="tome-rule-gem" />
        </div>

        <ul className="tome-crests">
          {sheet.abilities.map((a) => {
            const tier = rankTier(a.tierIndex)
            return (
              <li key={a.ability} className="tome-crest-cell">
                <article className={`tome-crest ${tier.className}`}>
                  <div className="tome-crest-shield">
                    <div className="tome-crest-gem" aria-hidden="true" />
                    <span className="tome-crest-code">{a.ability}</span>
                    <span className="tome-crest-value">
                      {a.unmeasurable ? '∞' : a.value}
                    </span>
                    <span className="tome-crest-tier">{tier.name}</span>
                    {a.eternal ? <span className="tome-crest-flag">Eternal</span> : null}
                  </div>
                  <div className="tome-crest-scroll">
                    <span className="tome-crest-metric">{a.drivingMetric}</span>
                    {a.explanation ? (
                      <span className="tome-crest-note">{a.explanation}</span>
                    ) : null}
                  </div>
                </article>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
