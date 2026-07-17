import { render, screen } from '@testing-library/react'
import { VersionBadge } from './VersionBadge'

describe('VersionBadge', () => {
  it('shows the app version (injected from package.json) with a hover tooltip', () => {
    render(<VersionBadge />)
    const badge = screen.getByTestId('app-version')
    expect(badge.textContent).toMatch(/^v\d+\.\d+\.\d+$/)
    expect(badge.getAttribute('title')).toMatch(/v\d+\.\d+\.\d+/)
    // accessible name for screen readers, since it is otherwise near-invisible
    expect(badge).toHaveAttribute('aria-label', expect.stringMatching(/version/i))
  })

  it('uses no inline style (SEC-018 / CSP style-src self)', () => {
    const { container } = render(<VersionBadge />)
    expect(container.querySelector('[style]')).toBeNull()
  })
})
