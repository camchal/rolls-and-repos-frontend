import { render, screen } from '@testing-library/react'
import { AboutPage } from './AboutPage'

describe('AboutPage (how scores work)', () => {
  it('explains the stats, tiers, data collection, and exceptions', () => {
    render(<AboutPage />)
    expect(screen.getByRole('heading', { name: /how scores work/i })).toBeInTheDocument()
    for (const code of ['STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA']) {
      expect(screen.getByText(code)).toBeInTheDocument()
    }
    expect(screen.getByText('Mythic')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /beyond measure/i })).toBeInTheDocument()
    expect(screen.getByText(/sampled from ~490 active developers/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /back/i })).toBeInTheDocument()
  })

  it('uses no inline style (SEC-018 / CSP style-src self)', () => {
    const { container } = render(<AboutPage />)
    expect(container.querySelector('[style]')).toBeNull()
  })
})
