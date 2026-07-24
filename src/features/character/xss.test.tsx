import { render, screen } from '@testing-library/react'
import type { CharacterSheet as CharacterSheetModel } from '../../api/model'
import { CharacterSheet } from './CharacterSheet'

// FE-15 (covers QA-10/11/12) - the headline XSS-inertness test: a full sheet whose
// every subject-controlled string is an injection payload must render entirely inert.
const xssSheet: CharacterSheetModel = {
  accountId: 1,
  login: '<script>alert("login")</script>',
  avatarUrl: 'javascript:alert("avatar")', // unsafe → placeholder, never an <img src>
  abilities: [
    {
      ability: '<img src=x onerror=alert(1)>',
      value: 3,
      drivingMetric: '"><script>alert(2)</script>',
      explanation: '<svg onload=alert(3)></svg>',
      tierIndex: 0,
    },
  ],
  class: '<iframe src=javascript:alert(4)></iframe>',
  level: 1,
  overallRank: 0,
  calibrationVersion: 'v0-uncalibrated',
  rankVersion: 'v0',
  bio: '<img src=x onerror=alert(5)>',
}

describe('character sheet XSS inertness (FE-15, SEC-015)', () => {
  it('renders every injected payload as inert text, creating no live nodes', () => {
    const { container } = render(<CharacterSheet sheet={xssSheet} />)

    // no attacker-controlled element was ever created from the strings…
    expect(container.querySelector('script')).toBeNull()
    expect(container.querySelector('iframe')).toBeNull()
    // the only <svg> is our own aria-hidden GitHub mark - the payloads created none
    container.querySelectorAll('svg').forEach((svg) => expect(svg).toHaveClass('crypt__gh-mark'))
    // the avatar is a placeholder (javascript: url rejected) and the bio's <img onerror>
    // payload is inert text, so there is no <img> at all
    expect(container.querySelectorAll('img')).toHaveLength(0)

    // …and the payloads appear verbatim as escaped text
    expect(screen.getByText('<script>alert("login")</script>')).toBeInTheDocument()
    expect(screen.getByText('<iframe src=javascript:alert(4)></iframe>')).toBeInTheDocument()
    expect(screen.getByText('<svg onload=alert(3)></svg>')).toBeInTheDocument()
    expect(screen.getByText('<img src=x onerror=alert(5)>')).toBeInTheDocument()
  })
})
