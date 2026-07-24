// The summoning-circle hex radar (docs/crypt-redesign.md section 5). Plots the six
// ability scores on a hexagonal radar: value 1..20 maps center..edge, the vertex gem
// takes the ability's tier colour, and the polygon glows necromantic green.
//
// Pure presenter (ADR-0011): geometry is computed from the backend's `value` and
// `tierIndex` only, in the fixed API order (Str, Dex, Con, Int, Wis, Cha - never
// sorted). Flags render distinctly: unmeasurable pins the vertex at max radius as a
// pulsing spectral infinity (FR-017), eternal adds a soul-loop (FR-019), partial
// cracks the gem (FR-018).
//
// Accessibility: the radar is an enhancement, not the only channel - the six plaques
// below carry every value/tier/explanation as text. The whole figure is aria-hidden
// and contains no focusable elements; pointer interaction mirrors what the plaques
// already offer (hover to cross-highlight, click to expand), and keyboard users get
// the same via the plaque buttons themselves.
//
// All colour lives in crypt.css classes (SEC-018, no inline style); the SVG carries
// only geometry attributes.

import type { AbilityScore } from '../../api/model'
import { rankTier } from './rankTheme'

const SIZE = 340
const CENTER = SIZE / 2
const RADIUS = 112
const LABEL_RADIUS = 140
const MAX_VALUE = 20
const RING_LEVELS = [5, 10, 15, 20]

/** Axis i of n, starting at the top and proceeding clockwise. */
function angleOf(i: number, n: number): number {
  return (-90 + (360 / n) * i) * (Math.PI / 180)
}

function pointAt(i: number, n: number, r: number): [number, number] {
  const a = angleOf(i, n)
  return [CENTER + r * Math.cos(a), CENTER + r * Math.sin(a)]
}

function toPoints(coords: [number, number][]): string {
  return coords.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
}

interface HexRadarProps {
  abilities: AbilityScore[]
  /** The ability code to highlight (hovered or expanded plaque), if any. */
  activeAbility: string | null
  onHover: (ability: string | null) => void
  onSelect: (ability: string) => void
}

export function HexRadar({ abilities, activeAbility, onHover, onSelect }: HexRadarProps) {
  const n = abilities.length
  if (n < 3) return null

  // Unmeasurable pins to the edge (the flag renders it as infinite, FR-017);
  // measured values plot 1..20 from the center.
  const radiusOf = (a: AbilityScore) =>
    a.unmeasurable === true ? RADIUS : (Math.min(Math.max(a.value, 0), MAX_VALUE) / MAX_VALUE) * RADIUS

  const polygon = toPoints(abilities.map((a, i) => pointAt(i, n, radiusOf(a))))

  return (
    <div className="crypt-radar" aria-hidden="true">
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="presentation">
        {/* Engraved guide rings at 5 / 10 / 15 / 20. */}
        {RING_LEVELS.map((level) => (
          <polygon
            key={level}
            className={`crypt-radar__ring${level === MAX_VALUE ? ' crypt-radar__ring--outer' : ''}`}
            points={toPoints(
              Array.from({ length: n }, (_, i) => pointAt(i, n, (level / MAX_VALUE) * RADIUS)),
            )}
          />
        ))}

        {/* Axis spokes. */}
        {abilities.map((a, i) => {
          const [x, y] = pointAt(i, n, RADIUS)
          return (
            <line
              key={a.ability}
              className="crypt-radar__spoke"
              x1={CENTER}
              y1={CENTER}
              x2={x.toFixed(1)}
              y2={y.toFixed(1)}
            />
          )
        })}

        {/* The summoned soul's shape. pathLength lets CSS draw it in from 0..1. */}
        <polygon className="crypt-radar__poly" points={polygon} pathLength={1} />

        {/* Axis labels. */}
        {abilities.map((a, i) => {
          const angle = angleOf(i, n)
          const [x, y] = pointAt(i, n, LABEL_RADIUS)
          const cos = Math.cos(angle)
          const sin = Math.sin(angle)
          const anchor = Math.abs(cos) < 0.3 ? 'middle' : cos > 0 ? 'start' : 'end'
          const dy = sin < -0.3 ? 0 : sin > 0.3 ? 10 : 5
          return (
            <text
              key={a.ability}
              className="crypt-radar__label"
              x={x.toFixed(1)}
              y={(y + dy).toFixed(1)}
              textAnchor={anchor}
            >
              {a.ability}
            </text>
          )
        })}

        {/* Vertex gems, tier-coloured; pointer interaction mirrors the plaques. */}
        {abilities.map((a, i) => {
          const beyond = a.unmeasurable === true
          const tierClass = beyond ? 'rank-tier beyond-measure-card' : rankTier(a.tierIndex).className
          const [x, y] = pointAt(i, n, radiusOf(a))
          const active = activeAbility === a.ability
          return (
            <g
              key={a.ability}
              className={`crypt-radar__vertex ${tierClass}${active ? ' is-active' : ''}`}
              transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}
              onMouseEnter={() => onHover(a.ability)}
              onMouseLeave={() => onHover(null)}
              onClick={() => onSelect(a.ability)}
            >
              {beyond ? (
                <text className="crypt-radar__inf">&#8734;</text>
              ) : (
                <rect className="crypt-radar__gem" x={-6} y={-6} width={12} height={12} transform="rotate(45)" />
              )}
              {a.eternal === true && <circle className="crypt-radar__eternal" cx={0} cy={-13} r={4} />}
              {a.partial === true && <line className="crypt-radar__crack" x1={-6} y1={6} x2={6} y2={-6} />}
            </g>
          )
        })}
      </svg>
    </div>
  )
}
