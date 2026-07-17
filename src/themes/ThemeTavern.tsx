import type { ThemeProps } from './types'
import './themeTavern.css'
import { Avatar } from '../features/character/Avatar'
import { rankTier } from '../features/character/rankTheme'

// Tavern — a cozy adventurers-guild quest board. Warm wood planks, tan leather and
// bronze fittings under candle-amber light. The approved Neon Arcade LAYOUT is reused
// beat for beat (marquee header with portrait ring + login/class/level + overall-rank
// badge, then six slanted parallelogram stat plaques with big branded numerals); only
// the SKIN changed. Every rating glow still reads var(--rank-accent) / var(--rank-glow)
// set by rankTier().className — no per-tier colour is hardcoded, and there is NO inline
// style attribute (all colour/gradient/clip-path/transform/animation lives in the CSS).

export function ThemeTavern({ sheet }: ThemeProps) {
  const overall = rankTier(sheet.overallRank)

  return (
    <section className="tav" aria-label={`${sheet.login} character sheet`}>
      <div className="tav__grain" aria-hidden="true" />

      <header className="tav__header">
        <div className="tav__banner" aria-hidden="true">
          <span className="tav__banner-word">Adventurers Guild</span>
        </div>

        <div className="tav__portrait">
          <div className="tav__portrait-ring" aria-hidden="true" />
          <Avatar avatarUrl={sheet.avatarUrl} login={sheet.login} />
        </div>

        <div className="tav__marquee">
          <h1 className="tav__login">
            <span className="tav__at" aria-hidden="true">@</span>
            {sheet.login}
          </h1>
          <p className="tav__subline">
            <span className="tav__class">{sheet.class}</span>
            <span className="tav__sep" aria-hidden="true">&#8226;</span>
            <span className="tav__level">
              Level <span className="tav__level-num">{sheet.level}</span>
            </span>
          </p>
        </div>

        <div className={`tav__rank ${overall.className}`}>
          <span className="tav__rank-tacks" aria-hidden="true" />
          <span className="tav__rank-label">Standing</span>
          <span className="tav__rank-value">{sheet.overallRank}</span>
          <span className="tav__rank-name">{overall.name}</span>
        </div>
      </header>

      <ul className="tav__stats">
        {sheet.abilities.map((a) => {
          const tier = rankTier(a.tierIndex)
          return (
            <li key={a.ability} className={`tav__panel ${tier.className}`}>
              <div className="tav__panel-skew">
                <span className="tav__tack tav__tack--tl" aria-hidden="true" />
                <span className="tav__tack tav__tack--tr" aria-hidden="true" />
                <span className="tav__tack tav__tack--bl" aria-hidden="true" />
                <span className="tav__tack tav__tack--br" aria-hidden="true" />

                <div className="tav__panel-inner">
                  <div className="tav__panel-top">
                    <span className="tav__code">{a.ability}</span>
                    <span className="tav__tier">{tier.name}</span>
                  </div>

                  <div
                    className="tav__value"
                    aria-hidden={a.unmeasurable ? 'true' : undefined}
                  >
                    {a.unmeasurable ? (
                      <span className="tav__infinity" aria-label="beyond measure">
                        &#8734;
                      </span>
                    ) : (
                      a.value
                    )}
                  </div>

                  <div className="tav__metric">{a.drivingMetric}</div>

                  {a.eternal ? <div className="tav__flag">Eternal</div> : null}

                  {a.explanation ? (
                    <p className="tav__explain">{a.explanation}</p>
                  ) : null}
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
