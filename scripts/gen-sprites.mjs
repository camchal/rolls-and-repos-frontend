#!/usr/bin/env node
// Generate the "Crypt of Commits" pixel-art sprite set via the OpenAI Images API
// (gpt-image-1) and save raw PNGs into art/raw/ (gitignored). A later bake step
// downscales + pins them to the crypt palette for the small committed assets under
// public/sprites/. Dependency-free: Node 18+ global fetch only.
//
// This ONLY touches atmospheric, baked-once sprites. Everything data-driven (the
// hex-radar, the 6 tier gemstones, all glows/flicker/dust) stays CSS/SVG per the
// redesign brief (docs/crypt-redesign.md section 9) and is NOT generated here.
//
// Usage:
//   OPENAI_API_KEY=sk-... node scripts/gen-sprites.mjs            # all sprites
//   OPENAI_API_KEY=sk-... node scripts/gen-sprites.mjs torch      # one sprite
//   node --env-file=../crypt-crawl/.env scripts/gen-sprites.mjs   # source key from sibling
//
// Cost: real charges on the OpenAI account. One call per asset below, quality
// "medium". Verify current gpt-image-1 pricing before large runs; stay under the
// agreed cap. Re-running regenerates (overwrites) only the named assets.

import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
// Raw generations land here (gitignored). Bake step will emit committed assets
// into public/sprites/.
const OUT_DIR = join(ROOT, "art", "raw");

// Palette pinned to docs/crypt-redesign.md section 2. Every prompt carries these
// exact hex codes so the whole set shares one coherent crypt palette.
const PALETTE =
  "strict limited palette ONLY these colors: cavern black #0b0b0f, " +
  "carved stone greys #15151d #1d1d27 #33333f, deep shadow #08080b, " +
  "bone parchment #e8e0cf, torch ember orange #ff7a1a to #ffb347, " +
  "necromantic green glow #39ff88 #5fe08a, spectral blue #7fd7ff, " +
  "blood crimson #b41e2e";

// Pixel-art rendering + palette, shared by everything. Deliberately NO scene words
// ("dungeon", "title screen") here: those make the model paint a whole environment,
// which fights sprite isolation. Scene mood is added only to crypt-bg below.
const BASE_STYLE =
  "16-bit pixel art, chunky visible pixels, dithered shading, flat lighting, " +
  "eerie but not gory. " +
  PALETTE;

// Cutout sprites: one isolated object on true transparency, placed over the crypt
// background via CSS. Heavy isolation language so the model does NOT paint a scene.
const SPRITE =
  BASE_STYLE +
  ". A single isolated game-asset icon, one object only, centered with generous empty " +
  "margin on all sides, cut-out sticker on a 100% transparent PNG alpha background. " +
  "The area around the object is EMPTY transparency: no scenery, no ground, no walls, " +
  "no background gradient, no vignette, no glow halo, no drop shadow, no cast light, " +
  "nothing behind the object, no text, no border.";

// Full-scene texture (crypt-bg only): here we DO want an environment that tiles.
const SCENE = BASE_STYLE + ", retro dungeon-crawler mood";

const ASSETS = {
  // Wall torch: one sprite, mirrored in CSS for the pair. Flame in ember palette;
  // the flicker/glow is added later in CSS, so keep the flame steady here.
  torch: {
    prompt:
      `An iron wall-sconce bracket holding a wooden torch that burns with a tall steady ` +
      `ember-orange flame, mounted as if on a wall, shown from the front. ${SPRITE}`,
    size: "1024x1024",
    background: "transparent",
  },
  // Stone gargoyle bookend: one sprite, mirrored for the left/right pair that
  // flanks the portrait niche and the page corners.
  gargoyle: {
    prompt:
      `A crouching carved stone gargoyle statue, weathered grey stone, facing forward-left, ` +
      `menacing but not gory. ${SPRITE}`,
    size: "1024x1024",
    background: "transparent",
  },
  // Corner cobweb: tucks into page/panel corners. Top-left oriented; mirror in CSS.
  cobweb: {
    prompt:
      `A dense spider cobweb spanning a top-left corner, bold bright bone-white #e8e0cf silk ` +
      `threads with high contrast, thick clearly visible strands radiating from the corner, ` +
      `chunky pixels. ONLY the silk threads are drawn and opaque; the spaces between the threads ` +
      `are fully transparent empty alpha. Absolutely no black square, no dark backing panel, no ` +
      `rectangle or box behind the web, no fill of any kind between the strands. ${SPRITE}`,
    size: "1024x1024",
    background: "transparent",
  },
  // Tomb portrait ring: a circular carved-stone ring seal. The round GitHub avatar
  // seats exactly in its transparent center hole; the tomb doors (CSS) open over it.
  "tomb-ring": {
    prompt:
      `Only the ring: a thick circular carved stone ring frame, a round stone portal seal ` +
      `for a tomb, viewed straight on, perfectly circular, chiseled weathered grey stone ` +
      `segments, faint moss in the cracks, small arcane rune notches around the rim. ` +
      `The entire center inside the ring is a see-through hole of transparent nothingness ` +
      `(NOT filled, no panel, no disc, no colour in the middle) so whatever is placed ` +
      `behind shows through the hole. ${SPRITE}`,
    size: "1024x1024",
    background: "transparent",
  },
  // The masthead logo mark: a bone d20 with the octocat engraved on the top face.
  // High quality tier - it IS the brand. Must read as a d20 (triangular faces) and
  // the octocat silhouette must be recognisable at ~54px display size.
  "logo-d20": {
    prompt:
      `A single twenty-sided die (d20) carved from pale weathered bone-ivory, shown in ` +
      `three-quarter view with clearly triangular faces and crisp bevelled edges. The large ` +
      `top face is engraved with the silhouette of the GitHub octocat mascot (round head with ` +
      `two small pointed cat ears, simple face, five short octopus tentacle legs) as a dark ` +
      `recessed carving that glows faint necromantic green. One or two side faces carry small ` +
      `engraved arcane runes. Hard dark outline, careful dithered bone shading. ${SPRITE}`,
    size: "1024x1024",
    background: "transparent",
    quality: "high",
  },
  // The winning portrait frame: a bone wreath ring. High quality tier - this is the
  // header hero asset. Same hole discipline as the other frames.
  "bone-ring": {
    prompt:
      `Only the wreath: an elegant circular wreath frame of interlocked bleached ivory ` +
      `bones (femurs, ribs, small vertebrae) woven tightly like a laurel wreath, with ` +
      `three small polished skulls worked into the ring at even spacing, viewed straight ` +
      `on, perfectly circular with an even ring thickness all the way around. Careful ` +
      `bone shading: warm ivory highlights, soft dithered shadows, fine cracks. The ` +
      `entire center inside the wreath is a see-through hole of transparent nothingness ` +
      `(NOT filled, no panel, no disc, no colour in the middle). ${SPRITE}`,
    size: "1024x1024",
    background: "transparent",
    quality: "high",
  },
  "arch-frame": {
    prompt:
      `Only the frame: an ornate gothic carved stone archway frame with a tall pointed arch, ` +
      `weathered grey stone with subtle skull and filigree carvings, viewed straight on. ` +
      `The entire interior opening of the arch is a see-through hole of transparent ` +
      `nothingness (NOT filled, no panel, no colour inside the opening). ${SPRITE}`,
    size: "1024x1536",
    background: "transparent",
  },
  "thorn-ring": {
    prompt:
      `Only the ring: a circular ring frame of twisted dark thorny vines with a few small ` +
      `glowing necromantic-green leaves and buds, viewed straight on, perfectly circular. ` +
      `The entire center inside the ring is a see-through hole of transparent nothingness ` +
      `(NOT filled, no panel, no disc, no colour in the middle). ${SPRITE}`,
    size: "1024x1024",
    background: "transparent",
  },
  // Portrait niche: an arched carved-stone alcove frame. The GitHub avatar (remote)
  // sits inside this; only the frame is a local sprite. Interior must be empty/hollow.
  niche: {
    prompt:
      `An empty arched carved-stone wall niche or alcove frame, rounded gothic arch top, ` +
      `chipped weathered grey stone, hollow dark empty interior, viewed straight on. ${SPRITE}`,
    size: "1024x1024",
    background: "transparent",
  },
  // Wax seal: the rank medallion base. Deliberately neutral crimson wax; the
  // tier-specific glow/tint is layered in CSS so one sprite serves all 6 ranks.
  "wax-seal": {
    prompt:
      `A round blob of dripping wax seal pressed with a blank arcane sigil, ` +
      `deep crimson wax, slightly irregular edge, no lettering. ${SPRITE}`,
    size: "1024x1024",
    background: "transparent",
  },
  // Cracked-stone frame: the tomb-slab border for the result panel. Needs a hollow
  // center (content renders inside), so this is a frame, not a filled slab.
  frame: {
    prompt:
      `Only the four-sided border of a cracked carved-stone tomb-slab frame, like an empty stone ` +
      `picture frame. The entire center is a see-through hole of transparent nothingness (NOT filled, ` +
      `no panel, no parchment, no colour in the middle) so whatever is placed behind shows through. ` +
      `Chiseled weathered edges, moss in the cracks, thick stone border only. ${SPRITE}`,
    size: "1536x1024",
    background: "transparent",
  },
  // Summoning loader glyph: the d20 shown while a lookup is in flight. Static sprite;
  // the "drawing-in" sigil animation is CSS/SVG on top.
  d20: {
    prompt:
      `A single twenty-sided die (d20) carved from dark stone, glowing with faint necromantic ` +
      `green runes on its faces, three-quarter view. ${SPRITE}`,
    size: "1024x1024",
    background: "transparent",
  },
  // Crypt background stone: seamless tileable dark stone-wall texture for the page
  // backdrop. Opaque, no objects, so torches/gargoyles read on top of it.
  "crypt-bg": {
    prompt:
      `Seamless tileable dark dungeon crypt stone-wall texture, cavern black mortar between ` +
      `rough carved grey blocks, faint moss, edges wrap perfectly, orthographic flat-on view, ` +
      `no objects, no light source. ${SCENE}`,
    size: "1024x1024",
    background: "opaque",
  },
};

async function generate(name, cfg) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error("Set OPENAI_API_KEY in your environment (or --env-file a gitignored .env).");

  process.stdout.write(`• ${name} … `);
  const res = await fetch("https://api.openai.com/v1/images/generations", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: "gpt-image-1",
      prompt: cfg.prompt,
      size: cfg.size,
      quality: cfg.quality ?? "medium",
      background: cfg.background,
      output_format: "png",
      n: 1,
    }),
  });

  if (!res.ok) throw new Error(`OpenAI ${res.status}: ${await res.text()}`);
  const json = await res.json();
  const b64 = json.data?.[0]?.b64_json;
  if (!b64) throw new Error(`No image in response: ${JSON.stringify(json).slice(0, 200)}`);

  const file = join(OUT_DIR, `${name}.png`);
  await writeFile(file, Buffer.from(b64, "base64"));
  console.log(`saved ${file}`);
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  const only = process.argv.slice(2);
  const names = only.length ? only : Object.keys(ASSETS);
  for (const name of names) {
    const cfg = ASSETS[name];
    if (!cfg) {
      console.error(`Unknown asset "${name}". Options: ${Object.keys(ASSETS).join(", ")}`);
      process.exitCode = 1;
      continue;
    }
    await generate(name, cfg);
  }
}

main().catch((err) => {
  console.error("\n" + err.message);
  process.exit(1);
});
