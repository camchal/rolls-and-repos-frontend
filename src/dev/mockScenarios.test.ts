import { ApiError } from '../api/client'
import { parseCharacterSheet } from '../api/guard'
import { SCENARIOS, resolveMock } from './mockScenarios'

describe('mock data service (dev-only)', () => {
  it('every character scenario resolves to a body the shape-guard accepts', async () => {
    const characters = SCENARIOS.filter((s) => s.group === 'Characters')
    const bodies = await Promise.all(characters.map((s) => resolveMock(s.key)))
    for (const body of bodies) {
      const sheet = parseCharacterSheet(body) // throws if malformed
      expect(sheet.login).toBeTruthy()
      expect(sheet.abilities).toHaveLength(6)
    }
  })

  it('the mega-account scenario carries the ∞ / partial flags', async () => {
    const sheet = parseCharacterSheet(await resolveMock('unmeasurable'))
    expect(sheet.abilities.find((a) => a.ability === 'WIS')?.unmeasurable).toBe(true)
    expect(sheet.abilities.find((a) => a.ability === 'CON')?.partial).toBe(true)
  })

  it('error scenarios reject with the matching ApiError kind', async () => {
    await Promise.all([
      expect(resolveMock('not-found')).rejects.toMatchObject({ kind: 'not_found' }),
      expect(resolveMock('unavailable')).rejects.toMatchObject({ kind: 'unavailable' }),
      expect(resolveMock('server-error')).rejects.toMatchObject({ kind: 'server' }),
      expect(resolveMock('network')).rejects.toMatchObject({ kind: 'network' }),
    ])
  })

  it('the malformed scenario resolves to a body the guard rejects (never a crash)', async () => {
    const body = await resolveMock('malformed')
    expect(() => parseCharacterSheet(body)).toThrow(ApiError)
  })
})
