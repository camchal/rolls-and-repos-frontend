# Rolls & Repos — Frontend

React 19 + TypeScript SPA (Vite, Tailwind, TanStack Query). A **thin presenter**:
it calls the backend's `GET /api/character/{username}` and renders the returned
character-sheet JSON. It holds **no secrets** and performs **no derivation** —
the single source of truth lives in the backend Domain.

## Specs & decisions live in the backend repo
This project is spec-driven. The constitution, requirements, architecture,
security threat model, and ADRs are the **system of record** and live in the
**backend repository** (`rolls-and-repos-backend`). Read those before building.

## Security notes (see backend `security.md`)
- No secrets in this repo, ever. Only non-secret `VITE_`-prefixed config; `.env*` is gitignored.
- No `dangerouslySetInnerHTML`; GitHub-supplied strings are rendered as escaped text.
- Avatar/links pass a `https:`-only `safeUrl()` check; strict CSP in production.

## Local development
```bash
npm ci          # install from the committed lockfile
npm run dev      # Vite dev server
npm test         # Vitest + React Testing Library
npm run lint      # ESLint (react/no-danger + jsx-a11y fail the build)
npm run typecheck # tsc, no emit
npm run build     # production bundle (no source maps)
```
Set `VITE_API_BASE_URL` (see `.env.example`) to point at the backend; empty means
same origin.

## Dev tools — mock data service
In **dev mode only**, a "🧪 Dev preview" dropdown appears above the lookup form. It
serves fake data for every result type (each character class, zero-activity, maxed,
the ∞/partial mega-account, plus loading and every error/malformed state) through the
real client → shape-guard → render path — no backend needed. You can also deep-link a
scenario: `?u=@mock:<scenario>` (e.g. `?u=@mock:unmeasurable`).

The mock module (`src/dev/`) is reached only behind `import.meta.env.DEV`, so it and all
of its fake data are **tree-shaken out of the production bundle**; `scripts/check-bundle.sh`
fails the build if the `@mock:` sentinel ever appears in `dist/`.

## Contract types
`src/api/types.ts` is generated from the backend's published OpenAPI contract,
vendored here as `contract/openapi.v1.json`. Never hand-edit either:
- `npm run sync:contract` — refresh the vendored contract from the sibling backend repo.
- `npm run gen:types` — regenerate `types.ts` from the vendored contract.
CI fails on any drift between the contract and the committed types.

## Status
Phase 7 (frontend) in progress — see the backend `tasks.md` for the build order (FE-1…16).
