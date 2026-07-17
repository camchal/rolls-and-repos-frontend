import type { ThemeProps } from './types'
import './themeArcane.css'
import { Avatar } from '../features/character/Avatar'
import { rankTier } from '../features/character/rankTheme'

// Arcane — a wizard's spellbook opened by candlelight. A midnight-indigo tome page
// scattered with faint constellations and a runic summoning circle behind the portrait,
// with six slanted arcane tablets for the stats. It reuses the approved Neon Arcade
// LAYOUT (marquee header + slanted parallelogram panels + big numerals) but drops the
// synthwave neon for a moonlit, candlelit skin. The rating glow is a soft arcane sigil
// aura keyed to each stat's tier: rankTier().className sets --rank-accent / --rank-glow
// ON the panel, and every rune, border and glow below reads those variables (never a
// hardcoded per-tier colour). No inline style attribute, so the CSP stays clean.

export function ThemeArcane({ sheet }: ThemeProps) {
  const overall = rankTier(sheet.overallRank)

  return (
    <section className="arc" aria-label={`${sheet.login} character sheet`}>
      <div className="arc__stars" aria-hidden="true" />
      <div className="arc__circle" aria-hidden="true" />
      <div className="arc__vignette" aria-hidden="true" />

      <header className="arc__header">
        <div className="arc__portrait">
          <div className="arc__portrait-sigil" aria-hidden="true" />
          <div className="arc__portrait-ring" aria-hidden="true" />
          <Avatar avatarUrl={sheet.avatarUrl} login={sheet.login} />
        </div>

        <div className="arc__marquee">
          <h1 className="arc__login">
            <span className="arc__at" aria-hidden="true">@</span>
            {sheet.login}
          </h1>
          <p className="arc__subline">
            <span className="arc__class">{sheet.class}</span>
            <span className="arc__sep" aria-hidden="true">&#10022;</span>
            <span className="arc__level">
              Level <span className="arc__level-num">{sheet.level}</span>
            </span>
          </p>
        </div>

        <div className={`arc__rank ${overall.className}`}>
          <span className="arc__rank-label">Rank</span>
          <span className="arc__rank-value">{sheet.overallRank}</span>
          <span className="arc__rank-name">{overall.name}</span>
        </div>
      </header>

      <ul className="arc__stats">
        {sheet.abilities.map((a) => {
          const tier = rankTier(a.tierIndex)
          return (
            <li key={a.ability} className={`arc__panel ${tier.className}`}>
              <div className="arc__panel-skew">
                <div className="arc__panel-aura" aria-hidden="true" />
                <div className="arc__panel-inner">
                  <div className="arc__panel-top">
                    <span className="arc__code">{a.ability}</span>
                    <span className="arc__tier">{tier.name}</span>
                  </div>

                  <div
                    className="arc__value"
                    aria-hidden={a.unmeasurable ? 'true' : undefined}
                  >
                    {a.unmeasurable ? (
                      <span className="arc__infinity" aria-label="beyond measure">
                        &#8734;
                      </span>
                    ) : (
                      a.value
                    )}
                  </div>

                  <div className="arc__metric">{a.drivingMetric}</div>

                  {a.eternal ? <div className="arc__flag">Everlasting</div> : null}
                  {a.partial ? <div className="arc__flag arc__flag--soft">Partial</div> : null}

                  {a.explanation ? <p className="arc__explain">{a.explanation}</p> : null}
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
