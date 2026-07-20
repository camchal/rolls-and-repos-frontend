#!/usr/bin/env bash
# Refresh the vendored OpenAPI contract from the sibling backend repo, then
# regenerate the TypeScript types from it. Run this whenever the backend
# publishes a new contract (contract/openapi.v1.json in rolls-and-repos-backend).
#
# Why vendor it: the frontend CI runs with only this repo checked out, so it can
# never reach across to the backend. The vendored copy (contract/openapi.v1.json)
# is the hermetic source the CI drift gate uses to regenerate & diff src/api/types.ts.
# Keeping it in sync with the backend's published contract is this manual step.
set -euo pipefail
cd "$(dirname "$0")/.."

SRC="${1:-../rolls-and-repos-backend/contract/openapi.v1.json}"
if [ ! -f "$SRC" ]; then
  echo "error: backend contract not found at: $SRC" >&2
  echo "pass the path explicitly:  npm run sync:contract -- /path/to/openapi.v1.json" >&2
  exit 1
fi

cp "$SRC" contract/openapi.v1.json
echo "Vendored contract updated from: $SRC"
npm run gen:types
echo "Regenerated src/api/types.ts - review & commit the diff."
