import { afterEach, beforeEach, vi } from 'vitest'
import type { ReactNode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import { ApiError } from './client'
import { shouldRetry, useCharacter } from './useCharacter'

const validDto = {
  accountId: 583231,
  login: 'octocat',
  avatarUrl: 'https://avatars.githubusercontent.com/u/583231',
  abilities: [
    { ability: 'INT', value: 17, drivingMetric: 'StarsTop100', explanation: '12,400 stars', tierIndex: 5 },
  ],
  class: 'Wizard',
  level: 7,
  overallRank: 5,
  calibrationVersion: 'v0-uncalibrated',
  rankVersion: 'v0',
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

function createWrapper() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>
  }
}

describe('useCharacter (FE-6)', () => {
  const fetchMock = vi.fn()

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock)
    fetchMock.mockReset()
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('resolves a success with the normalized sheet and lowercased path', async () => {
    fetchMock.mockResolvedValue(jsonResponse(validDto))
    const { result } = renderHook(() => useCharacter('OctoCat'), { wrapper: createWrapper() })
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current.data?.login).toBe('octocat')
    expect(result.current.data?.accountId).toBe(583231)
    expect(String(fetchMock.mock.calls[0]?.[0])).toBe('/api/character/octocat')
  })

  it('surfaces a 404 as a not_found error without retrying', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ title: 'nope' }, 404))
    const { result } = renderHook(() => useCharacter('ghost'), { wrapper: createWrapper() })
    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(result.current.error?.kind).toBe('not_found')
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('treats a low-activity Level 1 account as a normal success (FR-003)', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ ...validDto, level: 1 }))
    const { result } = renderHook(() => useCharacter('newbie'), { wrapper: createWrapper() })
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current.data?.level).toBe(1)
    expect(result.current.isError).toBe(false)
  })

  it('does not fetch for a blank username', () => {
    const { result } = renderHook(() => useCharacter('   '), { wrapper: createWrapper() })
    expect(result.current.fetchStatus).toBe('idle')
    expect(fetchMock).not.toHaveBeenCalled()
  })
})

describe('shouldRetry (FE-6)', () => {
  it('never retries terminal outcomes', () => {
    for (const kind of ['invalid', 'not_found', 'malformed'] as const) {
      expect(shouldRetry(0, new ApiError(kind, 'x'))).toBe(false)
    }
  })

  it('retries transient outcomes up to twice', () => {
    const e = new ApiError('unavailable', 'x')
    expect(shouldRetry(0, e)).toBe(true)
    expect(shouldRetry(1, e)).toBe(true)
    expect(shouldRetry(2, e)).toBe(false)
  })

  it('retries unknown (non-ApiError) errors briefly', () => {
    expect(shouldRetry(0, new Error('boom'))).toBe(true)
    expect(shouldRetry(2, new Error('boom'))).toBe(false)
  })
})
