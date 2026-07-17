import type { ThemeProps } from './types'
import './themeParchment.css'
import { Avatar } from '../features/character/Avatar'
import { rankTier } from '../features/character/rankTheme'

// Parchment — a 5e character sheet crossed with an illuminated manuscript. Aged cream
// vellum with sepia ink, deep-red rubric accents and wax/gilt touches. Reuses the
// approved Neon Arcade LAYOUT: a masthead (portrait in a ring, login, class, level and
// an overall-rank seal) above a grid of SLANTED PARALLELOGRAM stat cards, each with the
// ability code, a big ink numeral, the driving metric and the tier name. The rating
// glow is restyled as a saturated inked border plus a warm ink-bleed halo — keyed to
// each stat's tier via var(--rank-accent)/var(--rank-glow) from rankTier().className,
// never a hardcoded per-tier colour. No inline styles: all skin lives in the CSS.

export function ThemeParchment({ sheet }: ThemeProps) {
  const overall = rankTier(sheet.overallRank)

  return (
    <section className="parch" aria-label={`${sheet.login} character sheet`}>
      <div className="parch__grain" aria-hidden="true" />
      <div className="parch__vignette" aria-hidden="true" />

      <header className="parch__header">
        <div className="parch__portrait">
          <div className="parch__portrait-ring" aria-hidden="true" />
          <Avatar avatarUrl={sheet.avatarUrl} login={sheet.login} />
        </div>

        <div className="parch__masthead">
          <p className="parch__eyebrow" aria-hidden="true">Character Record</p>
          <h1 className="parch__login">
            <span className="parch__at" aria-hidden="true">@</span>
            {sheet.login}
          </h1>
          <p className="parch__subline">
            <span className="parch__class">{sheet.class}</span>
            <span className="parch__sep" aria-hidden="true">&#8226;</span>
            <span className="parch__level">
              Level <span className="parch__level-num">{sheet.level}</span>
            </span>
          </p>
        </div>

        <div className={`parch__rank ${overall.className}`}>
          <div className="parch__rank-seal" aria-hidden="true" />
          <span className="parch__rank-label">Rank</span>
          <span className="parch__rank-value">{sheet.overallRank}</span>
          <span className="parch__rank-name">{overall.name}</span>
        </div>
      </header>

      <ul className="parch__stats">
        {sheet.abilities.map((a) => {
          const tier = rankTier(a.tierIndex)
          return (
            <li key={a.ability} className={`parch__panel ${tier.className}`}>
              <div className="parch__panel-skew">
                <div className="parch__panel-inner">
                  <div className="parch__panel-top">
                    <span className="parch__code">{a.ability}</span>
                    <span className="parch__tier">{tier.name}</span>
                  </div>

                  <div className="parch__value" aria-hidden={a.unmeasurable ? 'true' : undefined}>
                    {a.unmeasurable ? (
                      <span className="parch__infinity" aria-label="beyond measure">
                        &#8734;
                      </span>
                    ) : (
                      a.value
                    )}
                  </div>

                  <div className="parch__metric">{a.drivingMetric}</div>

                  {a.eternal ? <div className="parch__flag">Eternal</div> : null}

                  {a.partial ? <div className="parch__note">Partial reckoning</div> : null}

                  {a.explanation ? <p className="parch__explain">{a.explanation}</p> : null}
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
