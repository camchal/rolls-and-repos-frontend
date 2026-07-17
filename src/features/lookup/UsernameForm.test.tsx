import { vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { UsernameForm } from './UsernameForm'

describe('UsernameForm (FE-7)', () => {
  it('submits the trimmed username when valid', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<UsernameForm onSubmit={onSubmit} />)

    await user.type(screen.getByLabelText(/github username/i), '  octocat  ')
    await user.click(screen.getByRole('button', { name: /roll character/i }))

    expect(onSubmit).toHaveBeenCalledExactlyOnceWith('octocat')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('blocks submit and shows an accessible error for invalid input', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<UsernameForm onSubmit={onSubmit} />)

    const input = screen.getByLabelText(/github username/i)
    await user.type(input, 'bad user!')
    await user.click(screen.getByRole('button', { name: /roll character/i }))

    expect(onSubmit).not.toHaveBeenCalled()
    const alert = screen.getByRole('alert')
    expect(alert).toBeInTheDocument()
    // the error is programmatically associated with the input
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAttribute('aria-describedby', alert.id)
  })

  it('clears the error once the user edits the field', async () => {
    const user = userEvent.setup()
    render(<UsernameForm onSubmit={vi.fn()} />)

    const input = screen.getByLabelText(/github username/i)
    await user.type(input, 'bad!')
    await user.click(screen.getByRole('button', { name: /roll character/i }))
    expect(screen.getByRole('alert')).toBeInTheDocument()

    await user.type(input, 'x')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(input).not.toHaveAttribute('aria-invalid')
  })

  it('disables the controls while a lookup is pending', () => {
    render(<UsernameForm onSubmit={vi.fn()} isPending />)
    expect(screen.getByLabelText(/github username/i)).toBeDisabled()
    expect(screen.getByRole('button')).toBeDisabled()
  })
})
