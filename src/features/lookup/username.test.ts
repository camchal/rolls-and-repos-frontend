import { isValidUsername } from './username'

describe('isValidUsername (FR-004 / SEC-020)', () => {
  it('accepts valid GitHub usernames', () => {
    for (const ok of ['octocat', 'a', 'user-name', 'Abc-123', 'a'.repeat(39)]) {
      expect(isValidUsername(ok)).toBe(true)
    }
  })

  it('rejects empty and over-length input', () => {
    expect(isValidUsername('')).toBe(false)
    expect(isValidUsername('a'.repeat(40))).toBe(false)
  })

  it('rejects out-of-grammar characters and injection payloads', () => {
    for (const bad of [
      'bad user',
      'user!',
      'a/b',
      'name.dot',
      'under_score',
      'emoji😀',
      '<script>',
      'a\nb',
    ]) {
      expect(isValidUsername(bad)).toBe(false)
    }
  })
})
