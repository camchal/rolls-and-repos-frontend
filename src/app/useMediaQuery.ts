// Reactive media-query hook on useSyncExternalStore (no deps, mirrors url.ts).
// Guards window.matchMedia so jsdom (which lacks it) resolves to false - tests and
// SSR-ish environments get the mobile/single-column behaviour.

import { useSyncExternalStore } from 'react'

export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia?.(query)
      if (!mql) return () => {}
      mql.addEventListener('change', onChange)
      return () => mql.removeEventListener('change', onChange)
    },
    () => window.matchMedia?.(query).matches ?? false,
    () => false,
  )
}
