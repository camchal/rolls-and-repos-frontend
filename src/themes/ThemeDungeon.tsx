import type { ThemeProps } from './types'
import './themeDungeon.css'
import { Avatar } from '../features/character/Avatar'
import { rankTier } from '../features/character/rankTheme'

// Dungeon — a cold carved-stone dungeon wall. Dark chiseled stone lit by torch amber
// and a touch of moss green, iron rivets and hanging chains. Reuses the approved
// marquee-header + slanted-parallelogram-stat-panel LAYOUT, re-skinned from neon into
// engraved stone slabs. Each panel's torch/rune glow reads var(--rank-accent) and
// var(--rank-glow) set by rankTier().className — no per-tier colour is hardcoded here,
// and there is NO inline style attribute (all look lives in themeDungeon.css) so the
// CSP stays clean.

export function ThemeDungeon({ sheet }: ThemeProps) {
  const overall = rankTier(sheet.overallRank)

  return (
    <section className="dgn" aria-label={`${sheet.login} character sheet`}>
      <div className="dgn__texture" aria-hidden="true" />
      <div className="dgn__torch dgn__torch--left" aria-hidden="true" />
      <div className="dgn__torch dgn__torch--right" aria-hidden="true" />

      <header className="dgn__header">
        <div className="dgn__chains" aria-hidden="true" />

        <div className="dgn__portrait">
          <div className="dgn__portrait-ring" aria-hidden="true" />
          <div className="dgn__portrait-rivets" aria-hidden="true" />
          <Avatar avatarUrl={sheet.avatarUrl} login={sheet.login} />
        </div>

        <div className="dgn__marquee">
          <h1 className="dgn__login">
            <span className="dgn__at" aria-hidden="true">@</span>
            {sheet.login}
          </h1>
          <p className="dgn__subline">
            <span className="dgn__class">{sheet.class}</span>
            <span className="dgn__sep" aria-hidden="true">&#8226;</span>
            <span className="dgn__level">
              Level <span className="dgn__level-num">{sheet.level}</span>
            </span>
          </p>
        </div>

        <div className={`dgn__rank ${overall.className}`}>
          <span className="dgn__rank-label">Rank</span>
          <span className="dgn__rank-value">{sheet.overallRank}</span>
          <span className="dgn__rank-name">{overall.name}</span>
        </div>
      </header>

      <ul className="dgn__stats">
        {sheet.abilities.map((a) => {
          const tier = rankTier(a.tierIndex)
          return (
            <li key={a.ability} className={`dgn__panel ${tier.className}`}>
              <div className="dgn__slab">
                <div className="dgn__slab-glow" aria-hidden="true" />
                <div className="dgn__slab-inner">
                  <div className="dgn__slab-top">
                    <span className="dgn__code">{a.ability}</span>
                    <span className="dgn__tier">{tier.name}</span>
                  </div>

                  <div className="dgn__value" aria-hidden={a.unmeasurable ? 'true' : undefined}>
                    {a.unmeasurable ? (
                      <span className="dgn__infinity" aria-label="beyond measure">
                        &#8734;
                      </span>
                    ) : (
                      a.value
                    )}
                  </div>

                  <div className="dgn__metric">{a.drivingMetric}</div>

                  {a.eternal ? <div className="dgn__flag">Eternal</div> : null}
                  {a.partial ? <div className="dgn__flag dgn__flag--partial">Partial</div> : null}

                  {a.explanation ? <p className="dgn__explain">{a.explanation}</p> : null}
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
