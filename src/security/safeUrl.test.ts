import { safeAvatarUrl, safeHttpsUrl } from './safeUrl'

describe('safeAvatarUrl (SEC-016)', () => {
  it('accepts an https avatar on the GitHub user-content CDN', () => {
    const ok = 'https://avatars.githubusercontent.com/u/583231?v=4'
    expect(safeAvatarUrl(ok)).toBe(ok)
  })

  it('accepts multi-level subdomains of githubusercontent.com (CSP parity)', () => {
    const ok = 'https://a.avatars.githubusercontent.com/u/1'
    expect(safeAvatarUrl(ok)).toBe(ok)
  })

  it('rejects non-https schemes', () => {
    expect(safeAvatarUrl('http://avatars.githubusercontent.com/u/1')).toBeNull()
    expect(safeAvatarUrl('javascript:alert(1)')).toBeNull()
    expect(safeAvatarUrl('data:image/png;base64,AAAA')).toBeNull()
    expect(safeAvatarUrl('vbscript:msgbox(1)')).toBeNull()
  })

  it('rejects hosts outside the CDN, including lookalikes', () => {
    expect(safeAvatarUrl('https://evil.com/u/1')).toBeNull()
    // suffix-spoof: real host is attacker.com
    expect(
      safeAvatarUrl('https://avatars.githubusercontent.com.attacker.com/u/1'),
    ).toBeNull()
    // no leading dot: not a subdomain
    expect(safeAvatarUrl('https://notgithubusercontent.com/u/1')).toBeNull()
    // apex is not a subdomain (mirrors CSP *.githubusercontent.com)
    expect(safeAvatarUrl('https://githubusercontent.com/u/1')).toBeNull()
  })

  it('rejects malformed, relative, and non-string inputs without throwing', () => {
    expect(safeAvatarUrl('not a url')).toBeNull()
    expect(safeAvatarUrl('/u/1')).toBeNull()
    expect(safeAvatarUrl('')).toBeNull()
    expect(safeAvatarUrl(null)).toBeNull()
    expect(safeAvatarUrl(undefined)).toBeNull()
  })
})

describe('safeHttpsUrl (SEC-016)', () => {
  it('accepts any well-formed https URL', () => {
    expect(safeHttpsUrl('https://github.com/octocat')).toBe(
      'https://github.com/octocat',
    )
  })

  it('rejects non-https and malformed inputs', () => {
    expect(safeHttpsUrl('http://github.com/octocat')).toBeNull()
    expect(safeHttpsUrl('javascript:alert(1)')).toBeNull()
    expect(safeHttpsUrl('ftp://example.com/x')).toBeNull()
    expect(safeHttpsUrl('nope')).toBeNull()
    expect(safeHttpsUrl(null)).toBeNull()
    expect(safeHttpsUrl(undefined)).toBeNull()
  })
})
