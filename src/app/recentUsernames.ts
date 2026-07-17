// Session-only recent usernames. In-memory module store (same pattern as url.ts) —
// it lives as long as the SPA is mounted and is cleared on a full page reload. NOT
// persisted: no localStorage/sessionStorage, nothing long-term (NFR-003 stays true).

import { useSyncExternalStore } from 'react'

const MAX_RECENTS = 8

let recents: readonly string[] = []
const listeners = new Set<() => void>()

function emit() {
  for (const listener of listeners) listener()
}

/**
 * Push a username to the front of the session recents (deduped case-insensitively,
 * capped). Dev `@mock:` scenario keys and blanks are ignored so they never appear.
 */
export function addRecentUsername(username: string): void {
  const name = username.trim()
  if (!name || name.startsWith('@mock:')) return
  const withoutDuplicate = recents.filter((r) => r.toLowerCase() !== name.toLowerCase())
  recents = [name, ...withoutDuplicate].slice(0, MAX_RECENTS)
  emit()
}

/** Clear the session recents (used by tests; could back a "clear" affordance later). */
export function clearRecentUsernames(): void {
  recents = []
  emit()
}

function subscribe(callback: () => void): () => void {
  listeners.add(callback)
  return () => {
    listeners.delete(callback)
  }
}

function getSnapshot(): readonly string[] {
  return recents
}

export function useRecentUsernames(): readonly string[] {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}
