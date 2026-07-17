// FE-6 — server-state for a character lookup (FR-002/003/040).
//
// TanStack Query owns loading/success/error and caching; this hook just wires the
// transport (FE-4) to the shape guard (FE-5). A low/zero-activity account is a
// perfectly ordinary success carrying level 1 (FR-003) — no special-casing here.

import { useQuery } from '@tanstack/react-query'
import { ApiError, type ApiErrorKind, requestCharacter } from './client'
import { parseCharacterSheet } from './guard'
import type { CharacterSheet } from './model'

/** Terminal outcomes: retrying can't change them, so fail fast. */
const TERMINAL_KINDS = new Set<ApiErrorKind>(['invalid', 'not_found', 'malformed'])

/** Retry only transient failures (unavailable/network/server), and only briefly. */
export function shouldRetry(failureCount: number, error: unknown): boolean {
  if (error instanceof ApiError && TERMINAL_KINDS.has(error.kind)) return false
  return failureCount < 2
}

export function useCharacter(username: string) {
  const normalized = username.trim().toLowerCase()
  return useQuery<CharacterSheet, ApiError>({
    queryKey: ['character', normalized],
    queryFn: async () => parseCharacterSheet(await requestCharacter(normalized)),
    enabled: normalized.length > 0,
    retry: shouldRetry,
    staleTime: 60_000,
  })
}
