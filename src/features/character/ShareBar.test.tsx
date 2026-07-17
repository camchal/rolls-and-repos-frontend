import { vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { ShareBar } from './ShareBar'

const URL = 'https://app.example/?u=octocat&view=share'

describe('ShareBar (FE-12 / FR-032)', () => {
  it('shows the link read-only and copies it to the clipboard', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    })

    render(<ShareBar url={URL} />)
    const input = screen.getByLabelText(/shareable link/i)
    expect(input).toHaveValue(URL)
    expect(input).toHaveAttribute('readonly')

    fireEvent.click(screen.getByRole('button', { name: /copy link/i }))
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith(URL)
    })
    expect(await screen.findByRole('button', { name: /copied!/i })).toBeInTheDocument()
  })
})
