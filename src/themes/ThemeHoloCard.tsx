import type { ThemeProps } from './types'
import './themeHoloCard.css'
import { Avatar } from '../features/character/Avatar'
import { rankTier } from '../features/character/rankTheme'

// Holo Card — a single premium collectible trading card (Pokemon / Magic: the
// Gathering). One large rounded card with an ornate frame whose accent is keyed to
// the overall rank; a framed portrait window with a title bar (login + level); the
// six abilities as compact crest rows that glow by their tier; a HOLOGRAPHIC sheen
// that sweeps diagonally across the whole card and extra foil shimmer on top-tier
// stats. The class is printed as the card "type" and one explanation is set as
// italic flavor text. Every colour, gradient, clip-path, transform, glow and
// animation lives in themeHoloCard.css — never an inline style — so the CSP stays
// `style-src 'self'`. Tier colour is read from var(--rank-accent)/var(--rank-glow)
// set by rankTier(...).className; nothing per-tier is hardcoded here or in the CSS.

/** Overall rank rendered as a row of foil gems, filled up to the rank. */
function RankGems({ rank }: { rank: number }) {
  const filled = Math.min(Math.max(Math.round(rank), 0), 5)
  return (
    <span className="holo-gems" role="img" aria-label={`Overall rank ${filled} of 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <span
          key={i}
          className={i < filled ? 'holo-gem holo-gem--on' : 'holo-gem'}
          aria-hidden="true"
        />
      ))}
    </span>
  )
}

export function ThemeHoloCard({ sheet }: ThemeProps) {
  const overall = rankTier(sheet.overallRank)

  // The single flavor line: the highest-tier measured stat's explanation, printed at
  // the foot of the card the way a real trading card sets its flavor text.
  const flavorStat = sheet.abilities
    .filter((a) => !a.unmeasurable && a.explanation)
    .reduce<(typeof sheet.abilities)[number] | undefined>(
      (best, a) => (best && best.tierIndex >= a.tierIndex ? best : a),
      undefined,
    )
  const flavor = flavorStat?.explanation ?? ''

  return (
    <section className={`holo ${overall.className}`} aria-label={`${sheet.login} character card`}>
      <article className="holo-card">
        {/* Layered sheens sit above the artwork but below the text. */}
        <div className="holo-foil" aria-hidden="true" />
        <div className="holo-sheen" aria-hidden="true" />
        <div className="holo-border" aria-hidden="true" />

        <div className="holo-inner">
          {/* Title bar: name + level, like a card's header strip. */}
          <header className="holo-titlebar">
            <h1 className="holo-login">
              <span className="holo-at" aria-hidden="true">@</span>
              {sheet.login}
            </h1>
            <span className="holo-level" aria-label={`Level ${sheet.level}`}>
              <span className="holo-level-lbl">LVL</span>
              <span className="holo-level-num">{sheet.level}</span>
            </span>
          </header>

          {/* Portrait window, framed like card art. */}
          <div className="holo-window">
            <div className="holo-window-glare" aria-hidden="true" />
            <div className="holo-portrait">
              <Avatar avatarUrl={sheet.avatarUrl} login={sheet.login} />
            </div>
            <div className="holo-typeline">
              <span className="holo-type-lbl">Type</span>
              <span className="holo-type-val">{sheet.class}</span>
              <span className="holo-rankline">
                <span className="holo-rank-name">{overall.name}</span>
                <RankGems rank={sheet.overallRank} />
              </span>
            </div>
          </div>

          {/* Six ability crest rows; each glows by its tier. */}
          <ul className="holo-stats">
            {sheet.abilities.map((a) => {
              const tier = rankTier(a.tierIndex)
              return (
                <li key={a.ability} className={`holo-row ${tier.className}`}>
                  <span className="holo-crest" aria-hidden="true">
                    <span className="holo-crest-face">{a.ability}</span>
                  </span>

                  <span className="holo-row-body">
                    <span className="holo-row-top">
                      <span className="holo-metric">{a.drivingMetric}</span>
                      {a.eternal ? <span className="holo-eternal">Eternal</span> : null}
                    </span>
                    <span className="holo-tier">{tier.name}</span>
                  </span>

                  <span
                    className="holo-value"
                    aria-label={a.unmeasurable ? 'Beyond measure' : `${a.value}`}
                  >
                    {a.unmeasurable ? (
                      <span className="holo-infinity" aria-hidden="true">
                        &#8734;
                      </span>
                    ) : (
                      a.value
                    )}
                  </span>
                </li>
              )
            })}
          </ul>

          {/* Flavor text box, set in italics like a real card. */}
          {flavor ? (
            <footer className="holo-flavor">
              <p className="holo-flavor-text">{flavor}</p>
            </footer>
          ) : null}
        </div>
      </article>
    </section>
  )
}
