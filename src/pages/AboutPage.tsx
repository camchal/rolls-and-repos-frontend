// "How scores work" (?view=about) - a plain-language explainer of the scoring model.
// Static content styled with the app's arcane palette; class-based only (no inline
// style, SEC-018) and no chart dependency (one hand-drawn SVG curve), so it stays within
// the strict CSP. Numbers reflect the v2-firehose calibration.

import { setQuery } from '../app/url'
import { rankTier } from '../features/character/rankTheme'
import './about.css'

// Each ability is rolled from ONE public GitHub metric, and defines one D&D class.
const ABILITIES = [
  { code: 'STR', name: 'Strength', metric: 'Contributions in the last year', klass: 'Fighter' },
  { code: 'DEX', name: 'Dexterity', metric: 'Distinct primary languages', klass: 'Rogue' },
  { code: 'CON', name: 'Constitution', metric: 'Account age plus longest streak', klass: 'Barbarian' },
  { code: 'INT', name: 'Intelligence', metric: 'Stars across your top repositories', klass: 'Wizard' },
  { code: 'WIS', name: 'Wisdom', metric: 'Pull requests, reviews and issues', klass: 'Cleric' },
  { code: 'CHA', name: 'Charisma', metric: 'Followers', klass: 'Bard' },
]

// The six rarity tiers and the 3 to 20 score band each covers (rank table v0).
const TIER_RANGES = ['3 to 7', '8 to 10', '11 to 13', '14 to 16', '17 to 19', '20']

// One log curve from a score of 3 up to 20 across a metric's range, as SVG points.
const CURVE = Array.from({ length: 41 }, (_, i) => {
  const x = i / 40
  const f = x <= 0 ? 0 : Math.log10(1 + x * 10000) / Math.log10(1 + 10000)
  return `${(10 + x * 180).toFixed(1)},${(92 - f * 78).toFixed(1)}`
}).join(' ')

export function AboutPage() {
  return (
    <section className="about" aria-label="How scores work">
      <header className="about__head">
        <h2 className="about__title font-pixel">How scores work</h2>
        <button type="button" className="about__back" onClick={() => setQuery({})}>
          ← Back
        </button>
      </header>

      <p className="about__lead">
        Rolls &amp; Repos reads a public GitHub profile and rolls it into a Dungeons &amp; Dragons
        character sheet: six ability scores, a class, a level, and an overall rank. Nothing is random,
        so the same profile always produces the same sheet.
      </p>

      <div className="about__section">
        <h3 className="about__h">The six abilities</h3>
        <p className="about__p">Each ability is rolled from a single GitHub metric, and names a D&amp;D class.</p>
        <ul className="about__abilities">
          {ABILITIES.map((a) => (
            <li key={a.code} className="about__ability">
              <span className="about__code">{a.code}</span>
              <span className="about__ability-body">
                <span className="about__ability-name">{a.name}</span>
                <span className="about__metric">{a.metric}</span>
              </span>
              <span className="about__class" data-class={a.klass}>{a.klass}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="about__section">
        <h3 className="about__h">Turning a metric into a score</h3>
        <p className="about__p">
          Every metric runs through the same curve to land on a score from <b>3 to 20</b>. More is always
          better, but with diminishing returns: going from 0 to 100 followers moves your score far more
          than 900 to 1,000 does. The curve is calibrated against real developers, so a typical active dev
          sits mid-scale and standouts pull ahead.
        </p>
        <svg className="about__curve" viewBox="0 0 200 104" role="img" aria-label="A rising curve: the score climbs fast at first, then levels off as the metric grows.">
          <line className="about__axis" x1="10" y1="92" x2="190" y2="92" />
          <line className="about__axis" x1="10" y1="10" x2="10" y2="92" />
          <polyline className="about__line" points={CURVE} />
          <text className="about__curve-label" x="1" y="16">20</text>
          <text className="about__curve-label" x="3" y="96">3</text>
          <text className="about__curve-label" x="118" y="102">more of the metric →</text>
        </svg>
      </div>

      <div className="about__section">
        <h3 className="about__h">Class, level and rank</h3>
        <dl className="about__defs">
          <dt>Class</dt>
          <dd>The D&amp;D class of your single highest ability. Most stars makes you a Wizard, most followers a Bard, and so on.</dd>
          <dt>Level (1 to 20)</dt>
          <dd>Overall experience: mostly your contributions, plus how long you&apos;ve been on GitHub. Even a brand-new account is a proud Level 1.</dd>
          <dt>Rank</dt>
          <dd>The rarity tier your best ability lands in. It is the one headline grade for the whole sheet.</dd>
        </dl>
      </div>

      <div className="about__section">
        <h3 className="about__h">Rarity tiers</h3>
        <p className="about__p">Every score falls into one of six tiers.</p>
        <ul className="about__tiers">
          {TIER_RANGES.map((range, i) => {
            const tier = rankTier(i)
            return (
              <li key={tier.name} className={`about__tier ${tier.className}`}>
                <span className="about__tier-name">{tier.name}</span>
                <span className="about__tier-range">{range}</span>
              </li>
            )
          })}
        </ul>
      </div>

      <div className="about__section">
        <h3 className="about__h">Where the numbers come from</h3>
        <p className="about__p">
          The curve is anchored to real data. We sampled roughly <b>490 active developers</b> from
          GitHub&apos;s public events stream, dropped bots, organisations, and brand-new throwaway accounts,
          and set each metric&apos;s ceiling from what remained. Account age and streak are capped at their
          real limits (GitHub&apos;s own age, and the one-year contribution window), so no tier is out of
          reach. Every sheet is stamped with the calibration version that produced it.
        </p>
      </div>

      <div className="about__section">
        <h3 className="about__h">Beyond measure</h3>
        <p className="about__p">
          A few accounts are so active that GitHub can&apos;t fully measure them. When a stat can&apos;t be
          sized it shows as <span className="about__beyond">Beyond Measure (∞)</span> and steps out of your
          class and rank rather than guessing a number. A contribution streak that fills the whole year
          shows as an <b>Eternal Streak</b>.
        </p>
      </div>

      <p className="about__foot">Calibration v2-firehose. Sampled from ~490 active developers.</p>
    </section>
  )
}
