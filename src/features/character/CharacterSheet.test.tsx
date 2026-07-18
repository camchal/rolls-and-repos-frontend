import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { sampleSheet, unmeasurableSheet } from '../../test/fixtures'
import { CharacterSheet } from './CharacterSheet'

describe('CharacterSheet (FE-10)', () => {
  it('displays login, class, level, overall rank, and all six abilities (FR-031)', () => {
    const { container } = render(<CharacterSheet sheet={sampleSheet} />)
    expect(screen.getByRole('heading', { name: 'octocat' })).toBeInTheDocument()
    expect(screen.getByText('Bard')).toBeInTheDocument()
    expect(screen.getByLabelText(/level 12/i)).toBeInTheDocument()

    // overallRank 5 → Mythic in the header (the CHA card also shows tier 5 by FR-051).
    const header = container.querySelector('header')
    expect(header).not.toBeNull()
    expect(within(header!).getByText('Mythic')).toBeInTheDocument()

    const region = screen.getByRole('region', { name: /character sheet for octocat/i })
    // each ability is now a toggle button that reveals its range bar
    expect(within(region).getAllByRole('button')).toHaveLength(6)
    for (const code of ['STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA']) {
      expect(within(region).getByText(code)).toBeInTheDocument()
    }
  })

  it('expands a stat to reveal its tier range bar on click (FR-030)', async () => {
    const user = userEvent.setup()
    render(<CharacterSheet sheet={sampleSheet} />)

    const strButton = screen.getByRole('button', { name: /^STR/ })
    expect(strButton).toHaveAttribute('aria-expanded', 'false')

    await user.click(strButton)
    expect(strButton).toHaveAttribute('aria-expanded', 'true')
    // the top tier band label — the raw GitHub numbers behind Mythic
    expect(screen.getByText('10.5k+')).toBeInTheDocument()

    await user.click(strButton)
    expect(strButton).toHaveAttribute('aria-expanded', 'false')
  })

  it('shows the blend note for CON instead of raw bands (FR-030)', async () => {
    const user = userEvent.setup()
    render(<CharacterSheet sheet={sampleSheet} />)
    await user.click(screen.getByRole('button', { name: /^CON/ }))
    expect(screen.getByText(/blends account age and streak/i)).toBeInTheDocument()
  })

  it('renders a hardened avatar img for a safe CDN url', () => {
    render(<CharacterSheet sheet={sampleSheet} />)
    const img = screen.getByRole('img', { name: /octocat's github avatar/i })
    expect(img).toHaveAttribute('src', sampleSheet.avatarUrl)
    expect(img).toHaveAttribute('loading', 'lazy')
    expect(img).toHaveAttribute('referrerpolicy', 'no-referrer')
  })

  it('falls back to an initial placeholder when the avatar url is unsafe', () => {
    render(<CharacterSheet sheet={{ ...sampleSheet, avatarUrl: 'http://evil.example/x.png' }} />)
    expect(screen.queryByRole('img', { name: /github avatar/i })).not.toBeInTheDocument()
    const placeholder = screen.getByRole('img', { name: /octocat avatar placeholder/i })
    expect(placeholder).toHaveTextContent('O')
  })

  it('uses no inline styles anywhere (SEC-018 / CSP style-src self)', () => {
    const { container } = render(<CharacterSheet sheet={sampleSheet} />)
    expect(container.querySelector('[style]')).toBeNull()
  })

  it('flags an uncalibrated sheet', () => {
    render(<CharacterSheet sheet={sampleSheet} />)
    expect(screen.getByText(/scores are uncalibrated/i)).toBeInTheDocument()
  })

  it('shows a Beyond Measure badge only when a stat is unmeasurable (FR-017)', () => {
    const { rerender } = render(<CharacterSheet sheet={sampleSheet} />)
    expect(screen.queryByText(/beyond measure/i)).toBeNull()

    rerender(<CharacterSheet sheet={unmeasurableSheet} />)
    // header sheet-level badge + the WIS card's ∞ badge
    expect(screen.getAllByText(/beyond measure/i).length).toBeGreaterThan(0)
    expect(screen.getByLabelText('beyond measure')).toHaveTextContent('∞')
    // a mega-account is still a valid, fully-rendered sheet with a class and level
    expect(screen.getByText('Wizard')).toBeInTheDocument()
    expect(screen.getByLabelText(/level 19/i)).toBeInTheDocument()
  })

  it('renders an unmeasurable stat as beyond-measure, not the Common sentinel (FR-017)', () => {
    const { container } = render(<CharacterSheet sheet={unmeasurableSheet} />)
    // the unmeasurable WIS card takes the beyond-measure look, not its tier-0 sentinel
    const wisCard = container.querySelector('.beyond-measure-card')
    expect(wisCard).not.toBeNull()
    expect(within(wisCard as HTMLElement).getByText('WIS')).toBeInTheDocument()
    expect(within(wisCard as HTMLElement).getByText(/infinite/i)).toBeInTheDocument()
    expect(within(wisCard as HTMLElement).queryByText(/common/i)).toBeNull()
  })

  it('shows an Eternal Streak badge when a stat is eternal (FR-019)', () => {
    const eternalSheet = {
      ...sampleSheet,
      abilities: sampleSheet.abilities.map((a) => (a.ability === 'CON' ? { ...a, eternal: true } : a)),
    }
    render(<CharacterSheet sheet={eternalSheet} />)
    expect(screen.getByText(/eternal streak/i)).toBeInTheDocument()
  })
})
