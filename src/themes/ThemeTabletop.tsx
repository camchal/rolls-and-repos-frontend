import type { ThemeProps } from './types'
import './themeTabletop.css'
import { Avatar } from '../features/character/Avatar'
import { rankTier } from '../features/character/rankTheme'

// A cozy Eurogame / Catan-style board. The six abilities are hexagonal wooden
// tiles laid out like a game board; each hex is tinted and haloed by its tier via
// var(--rank-accent)/var(--rank-glow) (set by rankTier(...).className). All colour,
// clip-paths, bevels and animation live in themeTabletop.css — no inline style.

/** Overall rank rendered as a small row of scoring pips (filled to the rank). */
function RankPips({ rank }: { rank: number }) {
  const filled = Math.min(Math.max(Math.round(rank), 0), 5)
  return (
    <div className="tt-pips" aria-label={`Overall rank ${filled} of 5`} role="img">
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} className={i < filled ? 'tt-pip tt-pip-on' : 'tt-pip'} />
      ))}
    </div>
  )
}

export function ThemeTabletop({ sheet }: ThemeProps) {
  return (
    <section className="tt-board" aria-label={`${sheet.login} character board`}>
      <div className="tt-grain" aria-hidden="true" />

      <header className="tt-header">
        {/* Portrait framed like a wooden player token. */}
        <div className="tt-token">
          <div className="tt-token-ring">
            <Avatar avatarUrl={sheet.avatarUrl} login={sheet.login} />
          </div>
        </div>

        <div className="tt-nameplate">
          <h1 className="tt-login">{sheet.login}</h1>

          {/* Class on a carved wooden banner. */}
          <div className="tt-banner">
            <span className="tt-banner-label">Class</span>
            <span className="tt-banner-value">{sheet.class}</span>
          </div>

          <div className="tt-meta">
            {/* Level as a wooden die / dial. */}
            <div className="tt-die" aria-label={`Level ${sheet.level}`}>
              <span className="tt-die-label">Lvl</span>
              <span className="tt-die-value">{sheet.level}</span>
            </div>

            <div className="tt-rank">
              <span className="tt-rank-label">Overall Rank</span>
              <RankPips rank={sheet.overallRank} />
            </div>
          </div>
        </div>
      </header>

      <ul className="tt-hexgrid">
        {sheet.abilities.map((a) => {
          const tier = rankTier(a.tierIndex)
          return (
            <li key={a.ability} className="tt-hexcell">
              <article className={`tt-hex ${tier.className}`}>
                <div className="tt-hex-inner">
                  <span className="tt-hex-tier">{tier.name}</span>
                  <span className="tt-hex-code">{a.ability}</span>
                  <span className="tt-hex-value">
                    {a.unmeasurable ? '∞' : a.value}
                  </span>
                  <span className="tt-hex-metric">{a.drivingMetric}</span>
                  {a.eternal ? <span className="tt-hex-flag">Eternal</span> : null}
                  {a.explanation ? (
                    <span className="tt-hex-note">{a.explanation}</span>
                  ) : null}
                </div>
              </article>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
