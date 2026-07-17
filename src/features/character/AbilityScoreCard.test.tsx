import { render, screen } from '@testing-library/react'
import type { AbilityScore } from '../../api/model'
import { AbilityScoreCard } from './AbilityScoreCard'

const intAbility: AbilityScore = {
  ability: 'INT',
  value: 17,
  drivingMetric: 'StarsTop100',
  explanation: '12,400 stars across top repos',
  tierIndex: 4,
}

describe('AbilityScoreCard (FE-9)', () => {
  it('shows the ability, value, explanation, and driving metric (FR-030)', () => {
    render(<AbilityScoreCard ability={intAbility} />)
    expect(screen.getByRole('heading', { name: 'INT' })).toBeInTheDocument()
    expect(screen.getByText('17')).toBeInTheDocument()
    expect(screen.getByText('12,400 stars across top repos')).toBeInTheDocument()
    expect(screen.getByText('StarsTop100')).toBeInTheDocument()
    expect(screen.getByText('Legendary')).toBeInTheDocument() // tierIndex 4
  })

  it('applies the tier accent class, not an inline style (SEC-018)', () => {
    const { container } = render(<AbilityScoreCard ability={intAbility} />)
    const card = container.querySelector('article')
    expect(card?.className).toContain('rank-tier-4')
    expect(container.querySelector('[style]')).toBeNull()
  })

  it('renders an unmeasurable ability as ∞ with a Beyond Measure badge, not its value (FR-017)', () => {
    const wis: AbilityScore = {
      ability: 'WIS',
      value: 3,
      drivingMetric: 'Engagement',
      explanation: "Pull requests, reviews, and issues are beyond GitHub's measurement limit for this account.",
      tierIndex: 0,
      unmeasurable: true,
    }
    render(<AbilityScoreCard ability={wis} />)
    expect(screen.getByLabelText('beyond measure')).toHaveTextContent('∞')
    expect(screen.getByText('Beyond Measure')).toBeInTheDocument()
    // the sentinel value and its floor tier name are NOT shown
    expect(screen.queryByText('3')).toBeNull()
    expect(screen.queryByText('Common')).toBeNull()
  })

  it('marks a partial ability (CON from age alone) while still showing its value (FR-018)', () => {
    const con: AbilityScore = {
      ability: 'CON',
      value: 18,
      drivingMetric: 'AccountAgeDays',
      explanation: 'derived from account age alone.',
      tierIndex: 4,
      partial: true,
    }
    render(<AbilityScoreCard ability={con} />)
    expect(screen.getByText('18')).toBeInTheDocument()
    expect(screen.getByText(/partial/i)).toBeInTheDocument()
  })

  it('marks a CON with an eternal streak, keeping its real value (FR-019)', () => {
    const con: AbilityScore = {
      ability: 'CON',
      value: 18,
      drivingMetric: 'AccountAgeDays',
      explanation: '3,000 days on GitHub with a streak past the one-year window.',
      tierIndex: 4,
      eternal: true,
    }
    render(<AbilityScoreCard ability={con} />)
    expect(screen.getByText('18')).toBeInTheDocument()
    expect(screen.getByText('∞ Eternal')).toBeInTheDocument()
    expect(screen.queryByText('Legendary')).toBeNull() // the tier gem is replaced by the eternal badge
  })

  it('renders subject-controlled strings inert — no HTML injection (SEC-015)', () => {
    const malicious: AbilityScore = {
      ability: '<script>alert(1)</script>',
      value: 3,
      drivingMetric: '<img src=x onerror=alert(2)>',
      explanation: '"><svg onload=alert(3)>',
      tierIndex: 0,
    }
    const { container } = render(<AbilityScoreCard ability={malicious} />)
    // the payloads appear as literal text…
    expect(screen.getByText('<script>alert(1)</script>')).toBeInTheDocument()
    expect(screen.getByText('"><svg onload=alert(3)>')).toBeInTheDocument()
    // …and no live nodes were created from them
    expect(container.querySelector('script')).toBeNull()
    expect(container.querySelector('img')).toBeNull()
    expect(container.querySelector('svg')).toBeNull()
  })
})
