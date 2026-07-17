// SEC-016 — URL hardening for subject-controlled fields.
//
// GitHub-supplied strings (avatarUrl, any profile link) are attacker-influenceable.
// Before such a value is ever used as an image src or link href it must pass through
// here: parsed with the built-in URL, forced to https:, and — for avatars — pinned to
// GitHub's user-content CDN. These functions NEVER throw and return null on any
// failure, so callers render a placeholder instead of an unsafe URL.

/**
 * Host suffix (a subdomain of) GitHub's user-content CDN, e.g.
 * `avatars.githubusercontent.com`. Mirrors the CSP `img-src *.githubusercontent.com`.
 */
const AVATAR_HOST_SUFFIX = '.githubusercontent.com'

/** Parse `raw` as an absolute `https:` URL, or return null. Never throws. */
function toHttpsUrl(raw: string | null | undefined): URL | null {
  if (typeof raw !== 'string' || raw.length === 0) return null
  let url: URL
  try {
    // No base: relative/scheme-less inputs throw and are rejected.
    url = new URL(raw)
  } catch {
    return null
  }
  return url.protocol === 'https:' ? url : null
}

/**
 * Returns `raw` iff it is a well-formed absolute `https:` URL whose host is a
 * subdomain of `githubusercontent.com`; otherwise null. Use for avatar `src`.
 */
export function safeAvatarUrl(raw: string | null | undefined): string | null {
  const url = toHttpsUrl(raw)
  if (!url) return null
  const host = url.hostname.toLowerCase()
  return host.endsWith(AVATAR_HOST_SUFFIX) ? url.toString() : null
}

/**
 * Returns `raw` iff it is a well-formed absolute `https:` URL; otherwise null.
 * Use for any subject-controlled link `href` (no host pin, but scheme-locked).
 */
export function safeHttpsUrl(raw: string | null | undefined): string | null {
  return toHttpsUrl(raw)?.toString() ?? null
}
