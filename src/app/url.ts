// Minimal URL state - deliberately not a router dependency (security.md §7 keeps the
// runtime dep count near-zero). We only read `?u`/`?view` and pushState on submit,
// built on React's useSyncExternalStore + the built-in URLSearchParams.

import { useSyncExternalStore } from 'react'

function subscribe(callback: () => void): () => void {
  window.addEventListener('popstate', callback)
  return () => {
    window.removeEventListener('popstate', callback)
  }
}

/** Reactive view of the current query string as URLSearchParams. */
export function useSearchParams(): URLSearchParams {
  const search = useSyncExternalStore(
    subscribe,
    () => window.location.search,
    () => '',
  )
  return new URLSearchParams(search)
}

/** Push a new query string and notify subscribers (no full page navigation). */
export function setQuery(params: Record<string, string>): void {
  const search = new URLSearchParams(params).toString()
  const url = search ? `${window.location.pathname}?${search}` : window.location.pathname
  window.history.pushState(null, '', url)
  window.dispatchEvent(new PopStateEvent('popstate'))
}

/** Absolute, shareable URL for a username (FR-032). Opens the interactive home page
 *  with the name pre-filled and summoned (legacy ?view=share links land there too). */
export function shareUrl(username: string): string {
  const params = new URLSearchParams({ u: username })
  return `${window.location.origin}${window.location.pathname}?${params.toString()}`
}
