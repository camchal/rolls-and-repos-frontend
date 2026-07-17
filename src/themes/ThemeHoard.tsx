import type { ThemeProps } from './types'
import './themeHoard.css'
import { Avatar } from '../features/character/Avatar'
import { rankTier } from '../features/character/rankTheme'

// Hoard — a dragon's treasure hoard rendered as a D&D character sheet. Near-black
// vault (#120d08) heaped in molten gold, a faint dragon-scale texture, and cut
// gemstones set into gilded angled plaques. The same approved layout as Neon Arcade
// (marquee header + six slanted parallelogram stat panels + big numerals), but the
// neon skin is stripped: every gem, gold rim and shine reads each stat's tier via
// var(--rank-accent) / var(--rank-glow) set by rankTier().className — no hardcoded
// per-tier colour, no inline styles (CSP stays clean).

export function ThemeHoard({ sheet }: ThemeProps) {
  const overall = rankTier(sheet.overallRank)

  return (
    <section className="hoard" aria-label={`${sheet.login} character sheet`}>
      <div className="hoard__scales" aria-hidden="true" />
      <div className="hoard__glimmer" aria-hidden="true" />

      <header className="hoard__header">
        <div className="hoard__portrait">
          <div className="hoard__portrait-ring" aria-hidden="true" />
          <div className="hoard__portrait-rivets" aria-hidden="true" />
          <Avatar avatarUrl={sheet.avatarUrl} login={sheet.login} />
        </div>

        <div className="hoard__marquee">
          <h1 className="hoard__login">
            <span className="hoard__at" aria-hidden="true">@</span>
            {sheet.login}
          </h1>
          <p className="hoard__subline">
            <span className="hoard__class">{sheet.class}</span>
            <span className="hoard__sep" aria-hidden="true">&bull;</span>
            <span className="hoard__level">
              Level <span className="hoard__level-num">{sheet.level}</span>
            </span>
          </p>
        </div>

        <div className={`hoard__rank ${overall.className}`}>
          <span className="hoard__rank-gem" aria-hidden="true" />
          <span className="hoard__rank-label">Rank</span>
          <span className="hoard__rank-value">{sheet.overallRank}</span>
          <span className="hoard__rank-name">{overall.name}</span>
        </div>
      </header>

      <ul className="hoard__stats">
        {sheet.abilities.map((a) => {
          const tier = rankTier(a.tierIndex)
          return (
            <li key={a.ability} className={`hoard__panel ${tier.className}`}>
              <div className="hoard__panel-skew">
                <span className="hoard__gem" aria-hidden="true" />
                <div className="hoard__panel-inner">
                  <div className="hoard__panel-top">
                    <span className="hoard__code">{a.ability}</span>
                    <span className="hoard__tier">{tier.name}</span>
                  </div>

                  <div className="hoard__value" aria-hidden={a.unmeasurable ? 'true' : undefined}>
                    {a.unmeasurable ? (
                      <span className="hoard__infinity" aria-label="beyond measure">
                        &#8734;
                      </span>
                    ) : (
                      a.value
                    )}
                  </div>

                  <div className="hoard__metric">{a.drivingMetric}</div>

                  {a.eternal ? <div className="hoard__flag">Eternal</div> : null}

                  {a.explanation ? <p className="hoard__explain">{a.explanation}</p> : null}
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
