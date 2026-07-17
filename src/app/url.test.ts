import { afterEach, beforeEach } from 'vitest'
import { setQuery, shareUrl } from './url'

describe('url helpers (FE-12)', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/')
  })
  afterEach(() => {
    window.history.replaceState(null, '', '/')
  })

  it('builds an absolute, shareable read-only URL', () => {
    expect(shareUrl('octocat')).toBe(`${window.location.origin}/?u=octocat&view=share`)
  })

  it('encodes special characters in the share URL', () => {
    expect(shareUrl('a b')).toContain('u=a+b')
  })

  it('pushes and clears the query string', () => {
    setQuery({ u: 'octocat' })
    expect(window.location.search).toBe('?u=octocat')
    setQuery({})
    expect(window.location.search).toBe('')
  })
})
