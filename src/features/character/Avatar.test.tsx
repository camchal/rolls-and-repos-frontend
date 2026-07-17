import { render, screen } from '@testing-library/react'
import { Avatar } from './Avatar'

const SAFE = 'https://avatars.githubusercontent.com/u/583231?v=4'

describe('Avatar (FE-11)', () => {
  it('renders a hardened <img> for a safe CDN url', () => {
    render(<Avatar avatarUrl={SAFE} login="octocat" />)
    const img = screen.getByRole('img', { name: /octocat's github avatar/i })
    expect(img.tagName).toBe('IMG')
    expect(img).toHaveAttribute('src', SAFE)
    expect(img).toHaveAttribute('loading', 'lazy')
    expect(img).toHaveAttribute('referrerpolicy', 'no-referrer')
    expect(img).toHaveAttribute('width', '96')
    expect(img).toHaveAttribute('height', '96')
  })

  it.each([
    ['http (non-https)', 'http://avatars.githubusercontent.com/u/1'],
    ['non-CDN https host', 'https://evil.example/u/1'],
    ['javascript: scheme', 'javascript:alert(1)'],
    ['empty', ''],
  ])('falls back to a placeholder for an unsafe url (%s)', (_label, url) => {
    render(<Avatar avatarUrl={url} login="octocat" />)
    expect(screen.queryByRole('img', { name: /github avatar/i })).not.toBeInTheDocument()
    const placeholder = screen.getByRole('img', { name: /octocat avatar placeholder/i })
    expect(placeholder.tagName).not.toBe('IMG')
    expect(placeholder).toHaveTextContent('O')
  })

  it('uses ? when there is no login initial', () => {
    render(<Avatar avatarUrl="ftp://x" login="  " />)
    expect(screen.getByRole('img', { name: /avatar placeholder/i })).toHaveTextContent('?')
  })
})
