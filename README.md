# Rolls & Repos - Frontend

> Turn a public GitHub profile into a D&D character sheet. Type a username, get six
> ability scores, a class, and a level - each derived transparently from public
> developer activity.

<!-- Drop a GIF of a live lookup here. This is the single most important thing on the page. -->
<p align="center">
  <img src="docs/media/demo.gif" alt="Looking up a GitHub profile and rendering its character sheet" width="720">
</p>

<!-- Once deployed: -->
**Live demo →** _coming soon_

![React 19](https://img.shields.io/badge/React-19-149ECA)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6)
![Vite](https://img.shields.io/badge/Vite-8-646CFF)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38BDF8)
![Vitest](https://img.shields.io/badge/tested-Vitest-6E9F18)

The companion **[rolls-and-repos-backend](../rolls-and-repos-backend)** does all the
derivation and holds the specs, architecture, and threat model. This repo is the face of it.

## The sheet

<!-- A few stills of different results tell the story fast. Swap in real screenshots. -->
| A high-level wizard | A fresh Level 1 | The ∞ mega-account |
|:---:|:---:|:---:|
| ![](docs/media/sheet-wizard.png) | ![](docs/media/sheet-level1.png) | ![](docs/media/sheet-infinity.png) |

Every stat on the sheet is explainable: the UI can name the metric that drove each
score, so the number never feels arbitrary. Low-activity accounts render a valid
Level 1 character, never an error.

## Highlights

- **Thin, honest presenter.** No secrets, no derivation. It calls
  `GET /api/character/{username}` and renders the returned JSON. The single source of
  truth lives in the backend Domain.
- **Every result state is designed.** Each character class, zero-activity, maxed,
  the ∞/partial mega-account, plus loading and every error/malformed state.
- **Dev preview harness.** A dev-only picker drives fake data for every result type
  through the real client → shape-guard → render path - no backend needed. Deep-linkable
  via `?u=@mock:<scenario>`. It is tree-shaken out of production, and a build check
  fails if any mock content reaches `dist/`.
- **Contract-locked types.** `src/api/types.ts` is generated from the backend's
  published OpenAPI contract; CI fails on any drift.
- **Security-conscious rendering.** No `dangerouslySetInnerHTML`; GitHub strings render
  as escaped text; avatar/links pass an `https:`-only `safeUrl()` check; strict CSP in
  production.

## Tech stack

React 19 · TypeScript · Vite · Tailwind CSS · TanStack Query · Vitest + React Testing
Library · ESLint (`react/no-danger` + `jsx-a11y` fail the build).

## Running locally

```bash
npm ci            # install from the committed lockfile
npm run dev       # Vite dev server
npm test          # Vitest + React Testing Library
npm run lint      # ESLint
npm run typecheck # tsc, no emit
npm run build     # production bundle (no source maps)
```

Set `VITE_API_BASE_URL` (see `.env.example`) to point at the backend; empty means same
origin. Only non-secret `VITE_`-prefixed config is used, and `.env*` is gitignored.

### Dev preview & mock data

In dev mode a "🧪 Dev preview" dropdown appears above the lookup form and serves fake
data for every result type through the real render path. Deep-link a scenario with
`?u=@mock:<scenario>` (e.g. `?u=@mock:unmeasurable`). The mock module (`src/dev/`) is
reached only behind `import.meta.env.DEV`; `scripts/check-bundle.sh` fails the build if
any dev-mock content appears in `dist/`.

### Regenerating contract types

`contract/openapi.v1.json` is the backend's OpenAPI contract, vendored here. Never
hand-edit it or `types.ts`:

```bash
npm run sync:contract  # refresh the vendored contract from the sibling backend repo
npm run gen:types      # regenerate types.ts from the vendored contract
```

## Companion repo

The **[backend](../rolls-and-repos-backend)** holds the derivation engine and the full
spec-driven story: constitution, requirements, architecture, ADRs, and threat model.

## License

_TODO: add a LICENSE file before making this repo public._
