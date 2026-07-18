// "How scores work" page (?view=about). Explains data collection and calibration.
// Static content (the v1-pilot numbers), with CSS + inline SVG visuals only, so it adds
// no chart dependency and stays within the strict CSP (no inline style, SEC-018).

import { setQuery } from '../app/url'

// Score a typical (median) and a strong (p90) active dev reaches, per stat, under v1-pilot.
const STATS = [
  { code: 'STR', metric: 'Contributions, last year', median: 15, strong: 18 },
  { code: 'DEX', metric: 'Distinct languages', median: 10, strong: 13 },
  { code: 'CON', metric: 'Account age and streak', median: 13, strong: 15 },
  { code: 'INT', metric: 'Stars, top 100 repos', median: 6, strong: 17 },
  { code: 'WIS', metric: 'PRs, reviews, issues', median: 12, strong: 17 },
  { code: 'CHA', metric: 'Followers', median: 9, strong: 17 },
]

const TIERS = [
  { name: 'Common', range: '3 to 7', tier: 0 },
  { name: 'Uncommon', range: '8 to 10', tier: 1 },
  { name: 'Rare', range: '11 to 13', tier: 2 },
  { name: 'Epic', range: '14 to 16', tier: 3 },
  { name: 'Legendary', range: '17 to 19', tier: 4 },
  { name: 'Mythic', range: '20', tier: 5 },
]

// A log curve from 3 to 20 across a metric's range, as SVG points.
const CEILING = 10000
const CURVE = Array.from({ length: 41 }, (_, i) => {
  const x = i / 40
  const value = x * CEILING
  const fraction = value <= 0 ? 0 : Math.log10(1 + value) / Math.log10(1 + CEILING)
  return `${(8 + x * 184).toFixed(1)},${(96 - fraction * 84).toFixed(1)}`
}).join(' ')

/** A 3 to 20 bar: solid to the typical dev's score, faded to the strong dev's score. */
function Spread({ median, strong }: { median: number; strong: number }) {
  return (
    <div className="jrpg-meter about-spread" aria-hidden="true">
      {Array.from({ length: 20 }, (_, i) => (
        <span
          key={i}
          className={i < median ? 'jrpg-seg jrpg-seg--on' : i < strong ? 'jrpg-seg jrpg-seg--mid' : 'jrpg-seg'}
        />
      ))}
    </div>
  )
}

export function AboutPage() {
  return (
    <section className="jrpg-window flex flex-col gap-6" aria-label="How scores work">
      <div className="flex items-center justify-between">
        <h2 className="jrpg-name font-pixel">How scores work</h2>
        <button type="button" className="jrpg-chip font-pixel" onClick={() => setQuery({})}>
          Back
        </button>
      </div>
      <p className="jrpg-subtitle">
        Each stat comes from one GitHub metric, scaled to how real active developers actually look.
      </p>

      <div>
        <h3 className="font-pixel text-slate-200">The six stats</h3>
        <p className="mt-1 text-xs text-slate-400">
          Solid marks a typical active dev. Faded marks a strong, top ten percent dev.
        </p>
        <ul className="mt-3 flex flex-col gap-3">
          {STATS.map((s) => (
            <li key={s.code} className="grid grid-cols-[3rem_1fr] items-center gap-3">
              <div>
                <div className="font-pixel text-slate-100">{s.code}</div>
                <div className="text-[10px] text-slate-400">{s.metric}</div>
              </div>
              <Spread median={s.median} strong={s.strong} />
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="font-pixel text-slate-200">From metric to score</h3>
        <p className="mt-1 text-sm text-slate-300">
          Every metric runs through a curve from 3 to 20. It is anchored so a typical active dev sits
          above the floor and standouts pull ahead. It is a spread of real developers, not a flat average.
        </p>
        <svg viewBox="0 0 200 110" className="mt-3 w-full max-w-sm" role="img" aria-label="A rising log curve from a score of 3 up to 20">
          <line x1="8" y1="96" x2="192" y2="96" stroke="#475569" strokeWidth="1" />
          <line x1="8" y1="12" x2="8" y2="96" stroke="#475569" strokeWidth="1" />
          <polyline points={CURVE} fill="none" stroke="#e8c15a" strokeWidth="2" />
          <text x="2" y="16" fill="#aab3e6" fontSize="8">20</text>
          <text x="4" y="100" fill="#aab3e6" fontSize="8">3</text>
          <text x="150" y="108" fill="#aab3e6" fontSize="8">metric</text>
        </svg>
      </div>

      <div>
        <h3 className="font-pixel text-slate-200">Rarity tiers</h3>
        <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {TIERS.map((t) => (
            <li key={t.name} className={`rank-tier-${t.tier} flex items-center justify-between rounded rank-badge px-2 py-1`}>
              <span className="text-xs font-semibold">{t.name}</span>
              <span className="text-[10px] tabular-nums">{t.range}</span>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="font-pixel text-slate-200">How the data was collected</h3>
        <p className="mt-1 text-sm text-slate-300">
          We sample developers who are active right now, from GitHub&apos;s public events stream, then drop
          bots, brand new accounts, and orgs. About four in five are noise.
        </p>
        <div className="mt-3 max-w-sm">
          <div className="jrpg-meter about-spread" aria-hidden="true">
            {Array.from({ length: 20 }, (_, i) => (
              <span key={i} className={i < 4 ? 'jrpg-seg jrpg-seg--on' : 'jrpg-seg'} />
            ))}
          </div>
          <p className="mt-1 text-xs text-slate-400">66 developers kept, out of 360 fetched.</p>
        </div>
      </div>

      <div>
        <h3 className="font-pixel text-slate-200">Beyond measure</h3>
        <p className="mt-1 text-sm text-slate-300">
          Some accounts are too active to measure. When GitHub cannot return a stat, it shows as beyond
          measure and is set aside from the class and rank. A contribution streak that fills the whole
          year shows as an eternal streak.
        </p>
      </div>

      <p className="jrpg-foot">Calibration v1-pilot. Sampled from 66 active developers, July 2026.</p>
    </section>
  )
}
