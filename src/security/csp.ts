// FE-13 - the single source of truth for the Content-Security-Policy (SEC-017/023).
//
// Strict and self-only: no 'unsafe-inline' / 'unsafe-eval', so this file must stay
// DOM-free (it is imported by vite.config.ts to inject the build-time <meta> tag and
// to generate the deployed _headers). The production bundle uses only external JS/CSS
// and zero inline styles (enforced by react/forbid-dom-props), so the app runs clean
// under this policy. `frame-ancestors` is header-only - it can't live in a <meta> tag.

export type CspDirectives = Record<string, string[]>

/**
 * Build the policy. `apiOrigin` is added to connect-src for a cross-origin API
 * (set VITE_API_BASE_URL to match); same-origin deployments need only 'self'.
 */
export function cspDirectives(apiOrigin?: string): CspDirectives {
  const connect = ["'self'"]
  if (apiOrigin) connect.push(apiOrigin)
  return {
    'default-src': ["'self'"],
    'script-src': ["'self'"],
    'style-src': ["'self'"],
    'img-src': ["'self'", 'https://*.githubusercontent.com'],
    'font-src': ["'self'"],
    'connect-src': connect,
    'base-uri': ["'none'"],
    'form-action': ["'none'"],
    'object-src': ["'none'"],
    'frame-ancestors': ["'none'"], // clickjacking defence (SEC-023) - header-only
  }
}

export function serializeCsp(directives: CspDirectives): string {
  return Object.entries(directives)
    .map(([name, sources]) => `${name} ${sources.join(' ')}`)
    .join('; ')
}

/** Policy for a <meta http-equiv> tag - omits frame-ancestors (meta can't express it). */
export function metaCsp(apiOrigin?: string): string {
  const { 'frame-ancestors': _frameAncestors, ...metaSafe } = cspDirectives(apiOrigin)
  return serializeCsp(metaSafe)
}

/** Full policy for an HTTP response header (includes frame-ancestors). */
export function headerCsp(apiOrigin?: string): string {
  return serializeCsp(cspDirectives(apiOrigin))
}

/** Contents of the deployed `_headers` file (Cloudflare Pages / Netlify format). */
export function headersFile(apiOrigin?: string): string {
  return [
    '/*',
    `  Content-Security-Policy: ${headerCsp(apiOrigin)}`,
    '  X-Content-Type-Options: nosniff',
    '  Referrer-Policy: no-referrer',
    '  X-Frame-Options: DENY',
    '  Cross-Origin-Opener-Policy: same-origin',
    // SEC: force HTTPS for two years incl. subdomains (Cloudflare terminates TLS but
    // does not add HSTS unless told to). Guards against first-visit SSL-strip/downgrade.
    '  Strict-Transport-Security: max-age=63072000; includeSubDomains; preload',
    // SEC: the app needs no powerful browser features - deny them all so a future
    // injection (or embedded frame) cannot reach geolocation, camera, mic, etc.
    '  Permissions-Policy: accelerometer=(), autoplay=(), camera=(), display-capture=(), encrypted-media=(), fullscreen=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), midi=(), payment=(), usb=()',
    '',
  ].join('\n')
}
