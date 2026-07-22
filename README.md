# Rolls & Repos - Frontend

React SPA that turns a public GitHub profile into a D&D character sheet. It calls
the backend's `GET /api/character/{username}` and renders the returned JSON. No
secrets, no derivation.

Backend and design docs live in [rolls-and-repos-backend](../rolls-and-repos-backend).

<p align="center">
  <img src="docs/media/demo.gif" alt="Rolls & Repos character sheet" width="720">
</p>

## Tech stack

React 19, TypeScript, Vite, Tailwind CSS, TanStack Query, Vitest + React Testing
Library.

## Run locally

```bash
npm ci
npm run dev        # Vite dev server
npm test           # Vitest
npm run build      # production bundle
```

Set `VITE_API_BASE_URL` (see `.env.example`) to point at the backend; empty means
same origin.

## License

_TODO: add a LICENSE before making this repo public._
