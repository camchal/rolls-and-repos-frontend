import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { sampleSheet, unmeasurableSheet } from '../../test/fixtures'
import { CharacterSheet } from './CharacterSheet'

describe('CharacterSheet (FE-10)', () => {
  it('displays login, class, level, overall rank, and all six abilities (FR-031)', () => {
    const { container } = render(<CharacterSheet sheet={sampleSheet} />)
    expect(screen.getByRole('heading', { name: 'octocat' })).toBeInTheDocument()
    expect(screen.getByText('Bard')).toBeInTheDocument()
    // Level is a stat card: "Level" label + its value
    expect(screen.getByText('Level').closest('.crypt__stat')).toHaveTextContent('12')

    // overallRank 5 → Mythic in the header (the CHA card also shows tier 5 by FR-051).
    const header = container.querySelector('header')
    expect(header).not.toBeNull()
    expect(within(header!).getByText('Mythic')).toBeInTheDocument()

    const region = screen.getByRole('region', { name: /character sheet for octocat/i })
    // each ability is now a toggle button that reveals its range bar
    expect(within(region).getAllByRole('button')).toHaveLength(6)
    for (const code of ['STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA']) {
      // the code appears on the plaque; the aria-hidden radar repeats it as an axis label
      expect(within(region).getByText(code, { selector: '.crypt__code' })).toBeInTheDocument()
    }
  })

  it('expands a stat to reveal its tier range bar on click (FR-030)', async () => {
    const user = userEvent.setup()
    render(<CharacterSheet sheet={sampleSheet} />)

    const strButton = screen.getByRole('button', { name: /^STR/ })
    expect(strButton).toHaveAttribute('aria-expanded', 'false')

    await user.click(strButton)
    expect(strButton).toHaveAttribute('aria-expanded', 'true')
    // the top tier band label - the raw GitHub numbers behind Mythic
    expect(screen.getByText('10.5k+')).toBeInTheDocument()

    await user.click(strButton)
    expect(strButton).toHaveAttribute('aria-expanded', 'false')
  })

  it('breaks CON into a range bar per ingredient - age and streak (FR-030)', async () => {
    const user = userEvent.setup()
    render(<CharacterSheet sheet={sampleSheet} />)
    await user.click(screen.getByRole('button', { name: /^CON/ }))
    // two component tracks with their own captions, not a bare "blends…" note
    expect(screen.getByText(/account age in days/i)).toBeInTheDocument()
    expect(screen.getByText(/longest streak in days/i)).toBeInTheDocument()
    expect(screen.queryByText(/blends account age and streak/i)).toBeNull()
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
    expect(screen.getByText('Level').closest('.crypt__stat')).toHaveTextContent('19')
  })

  it('renders an unmeasurable stat as beyond-measure, not the Common sentinel (FR-017)', () => {
    const { container } = render(<CharacterSheet sheet={unmeasurableSheet} />)
    // the unmeasurable WIS card takes the beyond-measure look, not its tier-0 sentinel
    const wisCard = container.querySelector('li.beyond-measure-card')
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

  it("renders the subject's bio when present", () => {
    render(<CharacterSheet sheet={sampleSheet} />)
    expect(screen.getByText('Professional cat. Herder of octopodes.')).toBeInTheDocument()
    expect(screen.queryByText(/no bio found/i)).toBeNull()
  })

  it('shows the friendly empty state when there is no bio', () => {
    // unmeasurableSheet has bio: null
    render(<CharacterSheet sheet={unmeasurableSheet} />)
    expect(screen.getByText('No bio found: maybe one day..')).toBeInTheDocument()
  })

  it('treats a blank/whitespace bio as no bio', () => {
    render(<CharacterSheet sheet={{ ...sampleSheet, bio: '   ' }} />)
    expect(screen.getByText('No bio found: maybe one day..')).toBeInTheDocument()
  })

  it('links to the subject\'s GitHub profile, safely, in a new tab', () => {
    render(<CharacterSheet sheet={sampleSheet} />)
    // the banner chip next to the name; its accessible name spells out the new tab
    const link = screen.getByRole('link', { name: /view @octocat on github/i })
    expect(link).toHaveAttribute('href', 'https://github.com/octocat')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'))
    expect(link).toHaveAttribute('rel', expect.stringContaining('noreferrer'))
    expect(link.querySelector('svg.crypt__gh-mark')).not.toBeNull()
  })
})
