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

## Status
Scaffold pending — see the backend `tasks.md` (not yet written) for the build order.
