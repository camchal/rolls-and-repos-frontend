import { render, screen } from '@testing-library/react'
import { ClassBadge } from './ClassBadge'

describe('ClassBadge (FE-9)', () => {
  it('renders the class as text (FR-020)', () => {
    render(<ClassBadge characterClass="Wizard" />)
    expect(screen.getByText('Wizard')).toBeInTheDocument()
  })

  it('renders a script-laden class name inert (SEC-015)', () => {
    const { container } = render(
      <ClassBadge characterClass="<script>alert(1)</script>" />,
    )
    expect(screen.getByText('<script>alert(1)</script>')).toBeInTheDocument()
    expect(container.querySelector('script')).toBeNull()
  })
})
