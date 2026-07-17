import type { ThemeProps } from './types'
import './themeHeraldry.css'
import { Avatar } from '../features/character/Avatar'
import { rankTier } from '../features/character/rankTheme'

// Heraldry — a royal Dungeons & Dragons proclamation. A deep heraldic ground quartered
// in crimson and royal blue, draped banners flanking a gold-signet portrait, and six
// slanted parallelogram stat panels reimagined as gold-edged knights' pennants. Each
// pennant's gilded shine is keyed to its stat's tier via the rank-theme variables
// (never a hardcoded per-tier colour — the banner edge, crest and glow all read
// var(--rank-accent) and var(--rank-glow) set by rankTier().className). No inline
// styles: every colour, gradient, clip-path, transform and glow lives in the .css.

export function ThemeHeraldry({ sheet }: ThemeProps) {
  const overall = rankTier(sheet.overallRank)

  return (
    <section className="hrl" aria-label={`${sheet.login} character sheet`}>
      <div className="hrl__quarters" aria-hidden="true" />
      <div className="hrl__fleur" aria-hidden="true" />

      <header className="hrl__header">
        <div className="hrl__drape hrl__drape--left" aria-hidden="true" />
        <div className="hrl__drape hrl__drape--right" aria-hidden="true" />

        <div className="hrl__portrait">
          <div className="hrl__portrait-ring" aria-hidden="true" />
          <Avatar avatarUrl={sheet.avatarUrl} login={sheet.login} />
        </div>

        <div className="hrl__marquee">
          <h1 className="hrl__login">
            <span className="hrl__at" aria-hidden="true">@</span>
            {sheet.login}
          </h1>
          <p className="hrl__subline">
            <span className="hrl__class">{sheet.class}</span>
            <span className="hrl__sep" aria-hidden="true">&#10022;</span>
            <span className="hrl__level">
              Level <span className="hrl__level-num">{sheet.level}</span>
            </span>
          </p>
        </div>

        <div className={`hrl__rank ${overall.className}`}>
          <span className="hrl__rank-crest" aria-hidden="true">&#10022;</span>
          <span className="hrl__rank-label">Rank</span>
          <span className="hrl__rank-value">{sheet.overallRank}</span>
          <span className="hrl__rank-name">{overall.name}</span>
        </div>
      </header>

      <ul className="hrl__stats">
        {sheet.abilities.map((a) => {
          const tier = rankTier(a.tierIndex)
          return (
            <li key={a.ability} className={`hrl__panel ${tier.className}`}>
              <div className="hrl__panel-skew">
                <span className="hrl__crest" aria-hidden="true">&#10022;</span>
                <div className="hrl__panel-inner">
                  <div className="hrl__panel-top">
                    <span className="hrl__code">{a.ability}</span>
                    <span className="hrl__tier">{tier.name}</span>
                  </div>

                  <div className="hrl__value" aria-hidden={a.unmeasurable ? 'true' : undefined}>
                    {a.unmeasurable ? (
                      <span className="hrl__infinity" aria-label="beyond measure">
                        &#8734;
                      </span>
                    ) : (
                      a.value
                    )}
                  </div>

                  <div className="hrl__metric">{a.drivingMetric}</div>

                  {a.eternal ? <div className="hrl__flag">Eternal</div> : null}

                  {a.explanation ? <p className="hrl__explain">{a.explanation}</p> : null}
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
