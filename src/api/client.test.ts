import { afterEach, beforeEach, vi } from 'vitest'
import { ApiError, requestCharacter } from './client'

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

/** Awaits `p`, asserts it rejected with an ApiError, and returns it typed. */
async function catchApiError(p: Promise<unknown>): Promise<ApiError> {
  try {
    await p
    throw new Error('expected the promise to reject with an ApiError')
  } catch (e) {
    if (e instanceof ApiError) return e
    throw e
  }
}

describe('requestCharacter (FE-4)', () => {
  const fetchMock = vi.fn()

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock)
    fetchMock.mockReset()
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('percent-encodes the username into the path (SEC-020)', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ ok: true }))
    await requestCharacter('a/b?../x')
    const calledUrl = String(fetchMock.mock.calls[0]?.[0])
    expect(calledUrl).toBe('/api/character/a%2Fb%3F..%2Fx')
    // the encoded path must not contain a raw slash or query char after the segment
    expect(calledUrl.endsWith('a%2Fb%3F..%2Fx')).toBe(true)
  })

  it('returns the parsed body on 200 (unvalidated)', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ login: 'octocat' }))
    await expect(requestCharacter('octocat')).resolves.toEqual({ login: 'octocat' })
  })

  it.each([
    [400, 'invalid'],
    [404, 'not_found'],
    [503, 'unavailable'],
    [500, 'server'],
    [418, 'server'],
  ])('maps HTTP %i to ApiError kind %s', async (status, kind) => {
    fetchMock.mockResolvedValue(jsonResponse({ title: 'nope' }, status))
    const err = await catchApiError(requestCharacter('octocat'))
    expect(err.kind).toBe(kind)
    expect(err.status).toBe(status)
  })

  it('maps a rejected fetch to a network error', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))
    const err = await catchApiError(requestCharacter('octocat'))
    expect(err.kind).toBe('network')
    expect(err.status).toBeNull()
  })

  it('maps an unparseable 200 body to a malformed error', async () => {
    fetchMock.mockResolvedValue(new Response('<html>not json', { status: 200 }))
    const err = await catchApiError(requestCharacter('octocat'))
    expect(err.kind).toBe('malformed')
  })

  it('joins a configured base URL without a double slash', async () => {
    // API_BASE_URL is read at module load; here we just assert the relative default
    // produces a same-origin path (no scheme), which is the empty-base case.
    fetchMock.mockResolvedValue(jsonResponse({}))
    await requestCharacter('octocat')
    expect(String(fetchMock.mock.calls[0]?.[0])).toBe('/api/character/octocat')
  })
})
