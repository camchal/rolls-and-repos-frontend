// FE-4 — typed transport for GET /api/character/{username} (FR-001).
//
// This layer only moves bytes: it builds the URL, performs the fetch, and maps the
// HTTP outcome onto a typed ApiError. It does NOT trust the 200 body — validation is
// the shape guard's job (FE-5). The username is percent-encoded into the path
// (SEC-020) so it can never break out of its path segment, even though the form
// already regex-validates it (defence in depth).

/** Base origin of the API. Empty ⇒ same origin (relative path). Non-secret (NFR-002). */
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '')

export type ApiErrorKind =
  | 'invalid' // 400 — username failed GitHub's grammar
  | 'not_found' // 404 — no such user, opted out, or not a personal profile
  | 'unavailable' // 503 — upstream unavailable and nothing cached
  | 'server' // unexpected 5xx / other status
  | 'network' // fetch itself rejected (offline, DNS, CORS)
  | 'malformed' // 200 body failed the shape guard (thrown by FE-5)

/** A control-flow outcome from the API, carried as a typed error for TanStack Query. */
export class ApiError extends Error {
  readonly kind: ApiErrorKind
  readonly status: number | null

  constructor(kind: ApiErrorKind, message: string, status: number | null = null) {
    super(message)
    this.name = 'ApiError'
    this.kind = kind
    this.status = status
  }
}

function statusToKind(status: number): ApiErrorKind {
  switch (status) {
    case 400:
      return 'invalid'
    case 404:
      return 'not_found'
    case 503:
      return 'unavailable'
    default:
      return 'server'
  }
}

/**
 * Fetch the raw character-sheet JSON for `username`. Returns the parsed body as
 * `unknown` (the caller validates it with the FE-5 guard). Throws {@link ApiError}
 * for any non-200 status or transport failure — it never resolves on failure.
 */
export async function requestCharacter(username: string): Promise<unknown> {
  // DEV-ONLY: a `@mock:<scenario>` username is served by the local mock data service
  // (dev preview of every result type). This whole branch — and the mock module it
  // imports — is tree-shaken from production, where `import.meta.env.DEV` is false.
  if (import.meta.env.DEV && username.startsWith('@mock:')) {
    const { resolveMock } = await import('../dev/mockScenarios')
    return resolveMock(username.slice('@mock:'.length))
  }

  const url = `${API_BASE_URL}/api/character/${encodeURIComponent(username)}`

  let response: Response
  try {
    response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    })
  } catch {
    throw new ApiError('network', 'Could not reach the server. Check your connection and try again.')
  }

  if (!response.ok) {
    throw new ApiError(statusToKind(response.status), `Request failed (${response.status}).`, response.status)
  }

  try {
    return (await response.json()) as unknown
  } catch {
    throw new ApiError('malformed', 'The server sent an unreadable response.', response.status)
  }
}
