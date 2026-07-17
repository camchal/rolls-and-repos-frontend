import type { ThemeProps } from './types'
import './themeMemphis.css'
import { Avatar } from '../features/character/Avatar'
import { rankTier } from '../features/character/rankTheme'

// Memphis — a 90s "Saved by the Bell" pop-geometric playground. A bold light stage
// scattered with confetti (dots, triangles, squiggles, zigzags) drawn purely in CSS.
// The six stats are loud circular badges with thick black outlines and hard offset
// shadows; each badge's ring/halo is keyed to its tier via the rank-theme variables
// (never a hardcoded per-tier colour — halo/ring all read var(--rank-accent) and
// var(--rank-glow) set by rankTier().className). No inline styles: the CSP stays clean.

export function ThemeMemphis({ sheet }: ThemeProps) {
  const overall = rankTier(sheet.overallRank)

  return (
    <section className="mem" aria-label={`${sheet.login} character sheet`}>
      <div className="mem__confetti" aria-hidden="true" />

      <header className="mem__header">
        <div className="mem__portrait">
          <span className="mem__portrait-blob mem__portrait-blob--a" aria-hidden="true" />
          <span className="mem__portrait-blob mem__portrait-blob--b" aria-hidden="true" />
          <div className="mem__portrait-frame">
            <Avatar avatarUrl={sheet.avatarUrl} login={sheet.login} />
          </div>
        </div>

        <div className="mem__identity">
          <h1 className="mem__login">
            <span className="mem__at" aria-hidden="true">@</span>
            {sheet.login}
          </h1>
          <p className="mem__subline">
            <span className="mem__class">{sheet.class}</span>
            <span className="mem__level">
              <span className="mem__level-word">Lvl</span>
              <span className="mem__level-num">{sheet.level}</span>
            </span>
          </p>
        </div>

        <div className={`mem__rank ${overall.className}`}>
          <span className="mem__rank-halo" aria-hidden="true" />
          <span className="mem__rank-label">Rank</span>
          <span className="mem__rank-value">{sheet.overallRank}</span>
          <span className="mem__rank-name">{overall.name}</span>
        </div>
      </header>

      <ul className="mem__stats">
        {sheet.abilities.map((a) => {
          const tier = rankTier(a.tierIndex)
          return (
            <li key={a.ability} className={`mem__stat ${tier.className}`}>
              <span className="mem__stat-halo" aria-hidden="true" />
              <div className="mem__badge">
                <span className="mem__code">{a.ability}</span>
                <span className="mem__value" aria-hidden={a.unmeasurable ? 'true' : undefined}>
                  {a.unmeasurable ? (
                    <span className="mem__infinity" aria-label="beyond measure">
                      &#8734;
                    </span>
                  ) : (
                    a.value
                  )}
                </span>
                <span className="mem__tier">{tier.name}</span>
              </div>

              <div className="mem__stat-body">
                <div className="mem__metric">{a.drivingMetric}</div>
                {a.eternal ? <span className="mem__flag">Eternal</span> : null}
                {a.explanation ? <p className="mem__explain">{a.explanation}</p> : null}
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
