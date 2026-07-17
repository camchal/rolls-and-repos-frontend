import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { DevScenarioPicker } from './DevScenarioPicker'
import { SCENARIOS } from './mockScenarios'

describe('DevScenarioPicker (dev-only)', () => {
  it('lists every scenario and emits an @mock: username on select', async () => {
    const onSelect = vi.fn()
    render(<DevScenarioPicker onSelect={onSelect} />)

    const select = screen.getByLabelText(/dev preview/i)
    for (const scenario of SCENARIOS) {
      expect(screen.getByRole('option', { name: scenario.label })).toBeInTheDocument()
    }

    await userEvent.selectOptions(select, 'unmeasurable')
    expect(onSelect).toHaveBeenCalledWith('@mock:unmeasurable')
  })

  it('uses no inline style (SEC-018 / CSP style-src self)', () => {
    const { container } = render(<DevScenarioPicker onSelect={() => {}} />)
    expect(container.querySelector('[style]')).toBeNull()
  })
})
