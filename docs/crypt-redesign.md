# Front page redesign: The Crypt of Commits

A design brief for the Rolls & Repos front page overhaul. Aesthetic pivot from the
current heraldic-royal Arcane look to a **spooky D&D crypt, pixel-art heavy** theme,
built around an **ability hex-radar** as the centerpiece, with more interactivity.

This is a presentation-only redesign. No backend or contract changes. The crypt theme
**fully replaces** the current heraldic-royal Arcane look across the whole sheet (not a
reskin over the old structure); pennant/panel components may be rebuilt as crypt
equivalents.

---

## 1. Concept

The page is a torch-lit dungeon crypt. Looking up a GitHub user is "summoning a soul"
from the crypt; the resulting character sheet is a carved stone tomb-slab. The
centerpiece is a glowing arcane **summoning-circle hex-radar** that plots the six
ability scores at a glance. Everything is pixel-art: torches, gargoyles, cobwebs,
gemstones, bones, wax seals.

Tone: eerie but playful, not gory. Flickering candlelight, drifting dust, a low green
necromantic glow. Think a retro dungeon-crawler title screen.

---

## 2. Palette (crypt)

All colour is delivered via CSS classes in CSS files. NO inline `style` attributes
(CSP is `style-src 'self'`; see constraints).

Base / environment:
- Cavern black: `#0b0b0f`
- Stone slab: `#15151d` / `#1d1d27`
- Carved stone edge (raised): `#33333f` highlight, `#08080b` shadow
- Bone / parchment text: `#e8e0cf`

Accents:
- Torch ember (primary CTA, active glow): `#ff7a1a` -> `#ffb347` gradient
- Necromantic green (the summoning circle, radar polygon, arcane glow): `#39ff88` at
  low opacity for fills, `#5fe08a` for strokes
- Spectral blue (hover/focus, ghost badges): `#7fd7ff`
- Blood crimson (danger, lowest values, mythic seal): `#b41e2e`

Tier gemstones (reskin the existing 6 tiers, count stays locked at 6, order unchanged):
| tierIndex | current name | crypt gemstone treatment |
|-----------|--------------|--------------------------|
| 0 | Common | dull bone grey, matte |
| 1 | Uncommon | moss / verdigris green |
| 2 | Rare | spectral blue crystal |
| 3 | Epic | necrotic violet |
| 4 | Legendary | ember gold, faint glow |
| 5 | Mythic | blood-crimson prismatic, strongest glow |

Keep tier NAMES as-is (Common..Mythic) unless we deliberately rename; the reskin is
colour/material only. Do not change the tier count (rankTheme.test.ts locks it at 6).

---

## 3. Typography

Self-host all fonts under `/public/fonts` (CSP `font-src 'self'`; no Google Fonts CDN).
- Display / headings / stat labels: a blocky pixel font (e.g. Press Start 2P or
  Silkscreen). Use sparingly and at readable sizes.
- Numbers (ability values, level): a chunky pixel font, large.
- Body / bio / ability explanations: a LEGIBLE font. Pixel fonts fail readability and
  contrast for sentences. Use VT323-style only for short flavour; use a clean sans for
  the actual explanation sentences so `contrast.test.ts` and `a11y.test.tsx` stay green.

---

## 4. Layout

### 4a. Landing / empty state (pre-search) — the crypt door

Currently this is a single prompt line, a form, and recents. It is the boring part.
Replace with an interactive crypt entrance:

```
+----------------------------------------------------------+
|  ~torch~                                        ~torch~   |
|                                                          |
|            R O L L S   &   R E P O S                     |
|         (pixel title, dripping/ember glow)              |
|                                                          |
|      "Speak a name, and the crypt will raise it."       |
|                                                          |
|        +--------------------------------------+          |
|        |  [ carve a github username...  ] [>] |          |  <- tombstone-shaped input
|        +--------------------------------------+          |
|                                                          |
|   Known haunts:  [ torvalds ]  [ gaearon ]  [ ... ]     |  <- pre-rolled gravestone chips
|                                                          |
|   Recently summoned:  ...session recents...              |
|                                                          |
|   ~cobwebs in corners, drifting dust, flickering light~ |
+----------------------------------------------------------+
```

- The input is a tombstone slab; submitting reads as "carving the name in".
- "Known haunts" are clickable pre-rolled example characters (torvalds, gaearon) so a
  first-time visitor sees a full sheet in one click. These are just usernames fed into
  the existing lookup; no new data.
- Torches flicker (CSS keyframes), honour `prefers-reduced-motion`.

### 4b. Loading state — the summoning

Replace "Rolling the dice for X" with a pixel d20 / summoning animation: an animated
green sigil drawing itself while the request is in flight. `role="status"` text stays
for screen readers.

### 4c. Result — the tomb slab

```
+==========================================================+
|  gargoyle                                      gargoyle   |
|        +--------+                                         |
|        | avatar |   @login  (carved)                      |  <- portrait in arched niche
|        +--------+   [ Class rune-banner ]                 |
|                     Lv.18            ( RANK SEAL )         |  <- wax-seal medallion, tier-glow
|                                                          |
|   "bio text or the empty-state epitaph"                  |
|                                                          |
|                 THE SUMMONING CIRCLE                     |
|                        Int                               |
|                    *---------*                           |
|                   / \       / \                          |
|              Cha *   *-----*   * Str                     |  <- hex-radar, 6 axes,
|                   \ /       \ /                           |     polygon glows green,
|              Wis  *----------*  Dex                       |     vertices = tier gemstones
|                        Con                               |
|                                                          |
|   +----------+ +----------+ +----------+                 |
|   | STR  18  | | DEX  10  | | CON  17  |                 |  <- 6 reliquary plaques,
|   | Legendary| | Uncommon | | Legendary|                 |     click to expand range bar
|   | Contrib. | | Langs    | | Age+Strk |                 |     (existing behaviour)
|   +----------+ +----------+ +----------+                 |
|   | INT  20  | | WIS  7   | | CHA  20  |                 |
|   | Mythic   | | Common   | | Mythic   |                 |
|   +----------+ +----------+ +----------+                 |
|                                                          |
|   [ View on GitHub ]      ~wax seal: calibration v2 ~   |
+==========================================================+
```

---

## 5. The hex-radar (centerpiece spec)

- Render as **SVG** (crisp geometry) with pixel-art gemstone sprites at the vertices,
  OR canvas if a pixelated fill is wanted. SVG is preferred for a11y + no extra deps.
- **6 axes in fixed API order:** Str, Dex, Con, Int, Wis, Cha (top, then clockwise).
  This order is guaranteed by the backend; do not sort.
- **Radial scale:** plot `ability.value` on 1..20 -> center..edge. Draw faint
  concentric hex rings at 5/10/15/20 as "engraved" guides.
- **Vertex gemstone colour = that ability's `tierIndex`** tier colour (the table above).
- **Polygon:** translucent necromantic-green fill, ember stroke. Animate it "drawing
  in" on load via stroke-dashoffset (respect reduced-motion: no animation, final state).
- **Flags:**
  - `unmeasurable` (Beyond Measure): plot that vertex at max radius as a spectral,
    pulsing "infinity" gemstone. Do NOT use the sentinel value/tier; render it distinctly
    (matches FR-017; today it shows as the infinity glyph + Infinite tier).
  - `eternal`: small crown/loop glyph on that vertex (CON).
  - `partial`: hollow/cracked gemstone on that vertex.
- **Interactivity:** hovering/focusing a radar vertex highlights the matching plaque
  below (and vice-versa); clicking a vertex expands that plaque's range bar. Keyboard
  reachable.
- **Accessibility:** the radar is an enhancement, not the only channel. The six plaques
  already carry value + tier + metric + explanation as text, so the radar can be
  `aria-hidden` OR given an `aria-label` summarising the profile. Keep the plaques.

---

## 6. Component-by-component

- **Portrait:** avatar in a pixel arched-stone niche flanked by gargoyle sprites.
- **Class:** a carved rune-banner; keep the per-class signature colour idea, restyled
  as a coloured torch/rune rather than a royal pennant.
- **Level:** big pixel number on a stone plate, colour-rated by the existing level->tier
  bucket (LEVEL_TIER_BOUNDS is the ONE allowed presentation mapping; keep it).
- **Rank:** the hero. A wax-seal / carved medallion whose glow + material is the overall
  tier gemstone. This is the verdict of the summoning.
- **Badges (Beyond Measure / Eternal Streak):** floating spectral sigils near the seal
  when earned. Ghostly for Beyond Measure, a phylactery/soul-jar for Eternal Streak.
- **Ability plaques:** carved stone niches, gemstone-tinted by tier, click to reveal the
  existing TierRangeBar (and CON's two-ingredient bars). Keep all current text.
- **Bio:** an epitaph carved on the slab. Empty-state (null or "") shows the existing
  friendly line as a faded epitaph, e.g. keep "No bio found: maybe one day.."
- **Footer:** "View on GitHub" as a torch-lit archway link; calibration/rank version as
  a pressed wax seal. Show the uncalibrated warning only when calibrationVersion
  contains "uncalibrated" (current data is "v2-firehose", so normally hidden).

---

## 7. Interactivity checklist (make it not boring)

- Flickering torches / candle glow (CSS keyframes).
- Drifting dust motes / parallax cobwebs on the crypt background.
- Radar polygon draws in on load; rank seal pulses by tier.
- Summon (loading) animation: pixel d20 / sigil.
- Radar-vertex <-> plaque cross-highlight and click-to-expand.
- Hover on gravestone example chips lights their torch.
- ALL motion gated behind `prefers-reduced-motion: reduce` (provide static fallbacks).

---

## 8. Hard constraints for the implementer (do not break)

- **Pure presenter, zero derivation (ADR-0011):** the UI only displays backend fields.
  The radar plots given `value`/`tierIndex`. The only permitted local mapping is the
  existing Level->tier bucket (LEVEL_TIER_BOUNDS).
- **6-tier count lock:** RANK_TIERS stays length 6, order unchanged (rankTheme.test.ts).
  Reskin colour/material only.
- **CSP `style-src 'self'`:** no inline `style` attributes anywhere (SEC-018). All
  colour, gradient, transform, animation lives in CSS files/classes.
- **Self-hosted assets:** fonts under `font-src 'self'`, pixel sprites under `img-src`.
  No external CDNs. Use `image-rendering: pixelated` for sprite crispness.
- **No router:** single page, state via the `?u=` query param (existing url helpers).
- **User style:** no emojis, no em-dashes in UI copy or code comments.
- **Keep tests green / extend them:** a11y.test.tsx, contrast.test.ts, csp.test.ts,
  xss.test.tsx, rankTheme.test.ts. Body/explanation text must stay WCAG-legible despite
  the dark crypt background and pixel fonts. Escape all user text (SEC-015).
- **XSS:** login, bio, explanations render as escaped text only.

---

## 9. Asset pipeline (hybrid: AI sprites + CSS/SVG)

Two sources, split by whether the asset is atmospheric (baked once) or data-driven
(recoloured/animated at runtime).

**AI-generated pixel sprites (gpt-image-1), static, one-time:**
- What: torches, gargoyles, cobwebs, crypt background/stone texture, the avatar niche
  arch, gargoyle bookends, wax seal, the d20 summoning loader glyph.
- These are generated once, saved under `/public/sprites/`, and served locally
  (satisfies CSP `img-src 'self'`). No runtime OpenAI dependency, no per-request cost.
- Cost: a full set is a few dollars at most at low/medium quality; well within a $5 cap.
- Consistency: generate the whole set as ONE sprite sheet in a single prompt so palette
  and style match, then slice. Request a transparent background and pin the prompt to the
  exact crypt palette hex codes in section 2. Use `image-rendering: pixelated` in CSS.
- Suggested prompt seed: "16-bit pixel-art sprite sheet, transparent background, dark
  dungeon crypt theme, palette limited to cavern black, carved grey stone, ember orange
  torchlight, necromantic green glow, bone white; elements: two wall torches, two stone
  gargoyles, cobweb corner, cracked-stone frame, wax seal, twenty-sided die."

**CSS/SVG, data-driven or animated (never baked images):**
- The hex-radar polygon, rings, and axis labels (geometry from `value`).
- The 6 tier gemstones (colour = `tierIndex` at runtime; a single gem shape recoloured
  by CSS class per tier, or 6 SVG variants). Do not bake these as fixed-colour PNGs.
- All glows, gradients, torch flicker, dust motes, draw-in animation, rank-seal pulse.

Avatar images stay remote from GitHub (existing `avatarUrl`); only the NICHE FRAME
around them is a local sprite.

## 10. Data cheat-sheet (from live API, :5231)

`GET /api/character/{username}` -> CharacterSheetDto:
- `login`, `avatarUrl`, `bio` (null | "" | text), `class`, `level` (1-20),
  `overallRank` (0-5), `calibrationVersion`, `rankVersion`, `accountId` (unused today).
- `abilities[]` in order Str, Dex, Con, Int, Wis, Cha, each:
  - `ability` (code), `value` (1-20), `drivingMetric`, `explanation` (a sentence),
    `tierIndex` (0-5), `unmeasurable`, `partial`, `eternal`,
    `tierValueThresholds` (6 lower bounds; null for CON and unmeasurable),
    `components[]` (CON only: AccountAgeDays + LongestStreakDays, each value + thresholds).

Example (torvalds): Wizard, Lv.18, Rank Mythic(5). Str 18 Legendary, Dex 10 Uncommon,
Con 17 Legendary, Int 20 Mythic, Wis 7 Common, Cha 20 Mythic. Good radar test case
(one low spike at Wis, two maxed at Int/Cha).
