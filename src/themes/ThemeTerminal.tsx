import type { ThemeProps } from './types'
import './themeTerminal.css'
import { Avatar } from '../features/character/Avatar'
import { rankTier } from '../features/character/rankTheme'

// Terminal — a retro cyberdeck / phosphor CRT readout. Pure-black stage, green/amber
// phosphor palette, monospace everywhere, faint scanlines and a soft bloom. Each stat
// is a terminal readout LINE with a segmented bar meter: the first `value` of 20 fixed
// segments are lit, and the lit portion glows by tier via var(--rank-accent) and
// var(--rank-glow) (set by rankTier(...).className). No hardcoded per-tier colour and
// no inline style: all colour, glow, clip-paths and animation live in themeTerminal.css
// so the production CSP stays clean.

const METER_SEGMENTS = 20
const METER_MAX = 20

/** A fixed 20-block bar meter; lights the first `value` blocks (never a dynamic width). */
function BarMeter({ value }: { value: number }) {
  const lit = Math.min(Math.max(Math.round(value), 0), METER_MAX)
  return (
    <div className="term__meter" aria-hidden="true">
      {Array.from({ length: METER_SEGMENTS }, (_, i) => (
        <span key={i} className={i < lit ? 'term__seg term__seg--on' : 'term__seg'} />
      ))}
    </div>
  )
}

export function ThemeTerminal({ sheet }: ThemeProps) {
  const overall = rankTier(sheet.overallRank)

  return (
    <section className="term" aria-label={`${sheet.login} character sheet`}>
      <div className="term__screen">
        <div className="term__scanlines" aria-hidden="true" />
        <div className="term__vignette" aria-hidden="true" />

        {/* Boot line: USER / CLASS / LVL with a blinking block cursor. */}
        <header className="term__window term__boot">
          <div className="term__window-bar" aria-hidden="true">
            <span className="term__dot" />
            <span className="term__window-title">rolls@repos: ~/character</span>
          </div>

          <div className="term__boot-body">
            <div className="term__portrait">
              <Avatar avatarUrl={sheet.avatarUrl} login={sheet.login} />
              <div className="term__portrait-frame" aria-hidden="true" />
            </div>

            <div className="term__bootlines">
              <p className="term__line">
                <span className="term__prompt" aria-hidden="true">&gt;</span>
                <span className="term__key">USER:</span>
                <span className="term__val term__val--user">{sheet.login}</span>
              </p>
              <p className="term__line">
                <span className="term__prompt" aria-hidden="true">&gt;</span>
                <span className="term__key">CLASS:</span>
                <span className="term__val">{sheet.class}</span>
              </p>
              <p className="term__line">
                <span className="term__prompt" aria-hidden="true">&gt;</span>
                <span className="term__key">LVL:</span>
                <span className="term__val term__val--amber">{sheet.level}</span>
                <span className="term__key term__key--rank">RANK:</span>
                <span className={`term__rank ${overall.className}`}>
                  <span className="term__rank-num">{sheet.overallRank}</span>
                  <span className="term__rank-name">{overall.name}</span>
                </span>
                <span className="term__cursor" aria-hidden="true" />
              </p>
            </div>
          </div>
        </header>

        {/* Stat block: each ability is a readout line with a segmented bar meter. */}
        <div className="term__window term__stats">
          <div className="term__window-bar" aria-hidden="true">
            <span className="term__dot" />
            <span className="term__window-title">run stats --all</span>
          </div>

          <ul className="term__statlist">
            {sheet.abilities.map((a) => {
              const tier = rankTier(a.tierIndex)
              return (
                <li key={a.ability} className={`term__stat ${tier.className}`}>
                  <div className="term__stat-head">
                    <span className="term__code">{a.ability}</span>
                    <span className="term__value">
                      {a.unmeasurable ? (
                        <span className="term__infinity" aria-label="beyond measure">
                          &#8734;
                        </span>
                      ) : (
                        a.value
                      )}
                    </span>
                    {a.eternal ? <span className="term__flag">[ETERNAL]</span> : null}
                    <span className="term__tier">{tier.name}</span>
                  </div>

                  <BarMeter value={a.unmeasurable ? METER_MAX : a.value} />

                  <p className="term__metric">
                    <span className="term__metric-mark" aria-hidden="true">{'//'}</span>
                    {a.drivingMetric}
                  </p>

                  {a.explanation ? <p className="term__explain">{a.explanation}</p> : null}
                </li>
              )
            })}
          </ul>
        </div>

        <p className="term__footer">
          <span className="term__prompt" aria-hidden="true">&gt;</span>
          session ready
          <span className="term__cursor term__cursor--footer" aria-hidden="true" />
        </p>
      </div>
    </section>
  )
}
