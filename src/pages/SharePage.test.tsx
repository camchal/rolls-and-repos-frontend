import { afterEach, beforeEach, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SharePage } from './SharePage'
import { sampleSheet } from '../test/fixtures'
import { jsonResponse, renderWithClient } from '../test/utils'

describe('SharePage (FE-12)', () => {
  const fetchMock = vi.fn()

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock)
    fetchMock.mockReset()
    window.history.replaceState(null, '', '/')
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('renders a read-only character for the shared username - no form (NFR-009)', async () => {
    fetchMock.mockResolvedValue(jsonResponse(sampleSheet))
    renderWithClient(<SharePage username="octocat" />)

    expect(
      await screen.findByRole('region', { name: /character sheet for octocat/i }),
    ).toBeInTheDocument()
    expect(screen.queryByLabelText(/github username/i)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /roll character/i })).not.toBeInTheDocument()
    expect(String(fetchMock.mock.calls[0]?.[0])).toBe('/api/character/octocat')
  })

  it('clears the query when "look up another" is clicked', async () => {
    const user = userEvent.setup()
    fetchMock.mockResolvedValue(jsonResponse(sampleSheet))
    renderWithClient(<SharePage username="octocat" />)

    await user.click(screen.getByRole('button', { name: /look up another/i }))
    expect(window.location.search).toBe('')
  })
})
