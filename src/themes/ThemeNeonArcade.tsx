import type { ThemeProps } from './types'
import './themeNeonArcade.css'
import { Avatar } from '../features/character/Avatar'
import { rankTier } from '../features/character/rankTheme'

// Neon Arcade — a 90s synthwave / OutRun arcade cabinet. Near-black stage with a
// perspective grid, CRT scanlines, and six slanted parallelogram stat panels whose
// neon bloom is keyed to each stat's tier via the rank-theme variables (never a
// hardcoded per-tier colour — outline/fill/glow all read var(--rank-accent) and
// var(--rank-glow) set by rankTier().className). No inline styles: the CSP stays clean.

export function ThemeNeonArcade({ sheet }: ThemeProps) {
  const overall = rankTier(sheet.overallRank)

  return (
    <section className="neon" aria-label={`${sheet.login} character sheet`}>
      <div className="neon__grid" aria-hidden="true" />
      <div className="neon__sun" aria-hidden="true" />

      <header className="neon__header">
        <div className="neon__portrait">
          <div className="neon__portrait-ring" aria-hidden="true" />
          <Avatar avatarUrl={sheet.avatarUrl} login={sheet.login} />
        </div>

        <div className="neon__marquee">
          <h1 className="neon__login">
            <span className="neon__at" aria-hidden="true">@</span>
            {sheet.login}
          </h1>
          <p className="neon__subline">
            <span className="neon__class">{sheet.class}</span>
            <span className="neon__sep" aria-hidden="true">/</span>
            <span className="neon__level">
              LVL <span className="neon__level-num">{sheet.level}</span>
            </span>
          </p>
        </div>

        <div className={`neon__rank ${overall.className}`}>
          <span className="neon__rank-label">Rank</span>
          <span className="neon__rank-value">{sheet.overallRank}</span>
          <span className="neon__rank-name">{overall.name}</span>
        </div>
      </header>

      <ul className="neon__stats">
        {sheet.abilities.map((a) => {
          const tier = rankTier(a.tierIndex)
          return (
            <li key={a.ability} className={`neon__panel ${tier.className}`}>
              <div className="neon__panel-skew">
                <div className="neon__panel-inner">
                  <div className="neon__panel-top">
                    <span className="neon__code">{a.ability}</span>
                    <span className="neon__tier">{tier.name}</span>
                  </div>

                  <div className="neon__value" aria-hidden={a.unmeasurable ? 'true' : undefined}>
                    {a.unmeasurable ? (
                      <span className="neon__infinity" aria-label="beyond measure">
                        &#8734;
                      </span>
                    ) : (
                      a.value
                    )}
                  </div>

                  <div className="neon__metric">{a.drivingMetric}</div>

                  {a.eternal ? <div className="neon__flag">Eternal</div> : null}

                  {a.explanation ? <p className="neon__explain">{a.explanation}</p> : null}
                </div>
              </div>
            </li>
          )
        })}
      </ul>

      <div className="neon__scanlines" aria-hidden="true" />
    </section>
  )
}
