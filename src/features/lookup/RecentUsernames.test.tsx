import { beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RecentUsernames } from './RecentUsernames'
import { addRecentUsername, clearRecentUsernames } from '../../app/recentUsernames'

describe('RecentUsernames (session recents)', () => {
  beforeEach(() => clearRecentUsernames())

  it('renders nothing when there are no recents', () => {
    const { container } = render(<RecentUsernames onSelect={() => {}} />)
    expect(container.firstChild).toBeNull()
  })

  it('shows recents most-recent-first, deduped case-insensitively', () => {
    addRecentUsername('octocat')
    addRecentUsername('torvalds')
    addRecentUsername('Octocat') // case-insensitive dup → moves to front, not duplicated
    render(<RecentUsernames onSelect={() => {}} />)
    expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual(['Octocat', 'torvalds'])
  })

  it('ignores dev @mock: keys and blanks', () => {
    addRecentUsername('@mock:maxed')
    addRecentUsername('   ')
    const { container } = render(<RecentUsernames onSelect={() => {}} />)
    expect(container.firstChild).toBeNull()
  })

  it('caps the list at 8', () => {
    for (let i = 0; i < 12; i += 1) addRecentUsername(`user${i}`)
    render(<RecentUsernames onSelect={() => {}} />)
    expect(screen.getAllByRole('button')).toHaveLength(8)
  })

  it('calls onSelect with the username when a chip is clicked', async () => {
    const onSelect = vi.fn()
    addRecentUsername('octocat')
    render(<RecentUsernames onSelect={onSelect} />)
    await userEvent.click(screen.getByRole('button', { name: 'octocat' }))
    expect(onSelect).toHaveBeenCalledWith('octocat')
  })
})
