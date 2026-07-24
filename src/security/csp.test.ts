import { cspDirectives, headerCsp, headersFile, metaCsp } from './csp'

describe('CSP (FE-13, SEC-017/023)', () => {
  it('is strict and self-only by default', () => {
    const d = cspDirectives()
    expect(d['default-src']).toEqual(["'self'"])
    expect(d['script-src']).toEqual(["'self'"])
    expect(d['style-src']).toEqual(["'self'"])
    expect(d['object-src']).toEqual(["'none'"])
    expect(d['base-uri']).toEqual(["'none'"])
    expect(d['form-action']).toEqual(["'none'"])
    expect(d['frame-ancestors']).toEqual(["'none'"])
    expect(d['img-src']).toContain('https://*.githubusercontent.com')
  })

  it('never allows unsafe-inline or unsafe-eval', () => {
    expect(headerCsp()).not.toMatch(/unsafe-inline|unsafe-eval/)
  })

  it('omits frame-ancestors from the meta form but keeps it in the header form', () => {
    expect(metaCsp()).not.toContain('frame-ancestors')
    expect(headerCsp()).toContain("frame-ancestors 'none'")
  })

  it('adds a cross-origin API to connect-src when provided', () => {
    expect(headerCsp('https://api.example.com')).toContain(
      "connect-src 'self' https://api.example.com",
    )
  })

  it('emits a _headers file with the CSP and hardening headers', () => {
    const file = headersFile()
    expect(file).toContain('/*')
    expect(file).toContain('Content-Security-Policy:')
    expect(file).toContain("frame-ancestors 'none'")
    expect(file).toContain('X-Content-Type-Options: nosniff')
    expect(file).toContain('X-Frame-Options: DENY')
    expect(file).toContain('Referrer-Policy: no-referrer')
    expect(file).toMatch(/Strict-Transport-Security: max-age=\d+; includeSubDomains; preload/)
    expect(file).toContain('Permissions-Policy:')
    expect(file).toMatch(/Permissions-Policy:[^\n]*geolocation=\(\)/)
  })
})
