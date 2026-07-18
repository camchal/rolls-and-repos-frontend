#!/usr/bin/env bash
# SEC-019 — audit the production bundle before it ships:
#   • no source maps (don't hand out readable source),
#   • no leaked GitHub token patterns (the frontend holds no secrets, NFR-002).
# Run after `npm run build`. CI runs this as a gate (.github/workflows/ci.yml).
set -euo pipefail
cd "$(dirname "$0")/.."

if [ ! -d dist ]; then
  echo "dist/ not found — run 'npm run build' first." >&2
  exit 1
fi

maps=$(find dist -name '*.map' || true)
if [ -n "$maps" ]; then
  echo "error: source maps emitted in the production bundle (SEC-019):" >&2
  echo "$maps" >&2
  exit 1
fi

if grep -rIEn 'gh[posur]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}' dist; then
  echo "error: possible GitHub token pattern found in the bundle (SEC-019)." >&2
  exit 1
fi

# The dev-only mock data service must be tree-shaken out of production. These strings
# exist ONLY in the dev mock module / scenario picker; if any appears in dist/, the mock
# (and its fake data) leaked into the shipped bundle. (We match mock CONTENT, not the bare
# `@mock:` prefix — prod code legitimately references that prefix to *exclude* mock keys.)
if grep -rIEn 'fake result types|dignified Level 1|Preview a result' dist; then
  echo "error: dev mock data/UI leaked into the production bundle." >&2
  exit 1
fi

echo "Bundle OK: no source maps, no token patterns, no dev mocks."
