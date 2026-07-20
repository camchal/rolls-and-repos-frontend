import { afterEach, beforeEach, vi } from 'vitest'
import { screen } from '@testing-library/react'
import { CharacterResult } from './CharacterResult'
import { sampleSheet } from '../../test/fixtures'
import { jsonResponse, renderWithClient } from '../../test/utils'

// FE-15 - explicit coverage of every query state (FR-002/003/040, SEC-021).
describe('CharacterResult states (FE-15)', () => {
  const fetchMock = vi.fn()

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock)
    fetchMock.mockReset()
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('renders nothing for a blank username', () => {
    const { container } = renderWithClient(<CharacterResult username="" />)
    expect(container).toBeEmptyDOMElement()
  })

  it('shows a loading status while fetching, then the sheet', async () => {
    let resolve!: (r: Response) => void
    fetchMock.mockReturnValue(
      new Promise<Response>((r) => {
        resolve = r
      }),
    )
    renderWithClient(<CharacterResult username="octocat" />)
    expect(await screen.findByRole('status')).toHaveTextContent(/rolling the dice/i)

    resolve(jsonResponse(sampleSheet))
    expect(
      await screen.findByRole('region', { name: /character sheet for octocat/i }),
    ).toBeInTheDocument()
  })

  it('renders a Level 1 success normally (FR-003)', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ ...sampleSheet, level: 1 }))
    renderWithClient(<CharacterResult username="newbie" />)
    await screen.findByRole('region', { name: /character sheet for octocat/i })
    expect(screen.getByText('Level').closest('.hrl__stat')).toHaveTextContent('1')
  })

  it('shows a friendly retry message on 503 (FR-040)', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ title: 'down' }, 503))
    renderWithClient(<CharacterResult username="octocat" />)
    expect(await screen.findByRole('alert')).toHaveTextContent(/unavailable/i)
  })

  it('shows a friendly error (never crashes) on a malformed 200 body (SEC-021)', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ nonsense: true }))
    renderWithClient(<CharacterResult username="octocat" />)
    expect(await screen.findByRole('alert')).toHaveTextContent(/something went wrong/i)
  })
})
