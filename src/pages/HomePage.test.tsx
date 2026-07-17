import { afterEach, beforeEach, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HomePage } from './HomePage'
import { sampleSheet } from '../test/fixtures'
import { jsonResponse, renderWithClient } from '../test/utils'

describe('HomePage (FE-12)', () => {
  const fetchMock = vi.fn()

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock)
    fetchMock.mockReset()
    window.history.replaceState(null, '', '/')
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('looks up a character and exposes a shareable link on success (FR-001/032)', async () => {
    const user = userEvent.setup()
    fetchMock.mockResolvedValue(jsonResponse(sampleSheet))
    renderWithClient(<HomePage />)

    await user.type(screen.getByLabelText(/github username/i), 'octocat')
    await user.click(screen.getByRole('button', { name: /roll character/i }))

    expect(
      await screen.findByRole('region', { name: /character sheet for octocat/i }),
    ).toBeInTheDocument()

    const share = screen.getByLabelText(/shareable link/i)
    expect(share).toHaveValue(`${window.location.origin}/?u=octocat&view=share`)
    expect(window.location.search).toContain('u=octocat') // bookmarkable
  })

  it('shows a friendly not-found message for a 404 (FR-002)', async () => {
    const user = userEvent.setup()
    fetchMock.mockResolvedValue(jsonResponse({ title: 'nope' }, 404))
    renderWithClient(<HomePage />)

    await user.type(screen.getByLabelText(/github username/i), 'ghost')
    await user.click(screen.getByRole('button', { name: /roll character/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent(/couldn't find/i)
  })
})
