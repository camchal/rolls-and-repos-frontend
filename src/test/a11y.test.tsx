import { afterEach, beforeEach, vi } from 'vitest'
import { screen } from '@testing-library/react'
import axe from 'axe-core'
import App from '../App'
import { sampleSheet } from './fixtures'
import { jsonResponse, renderWithClient } from './utils'

async function expectNoViolations(node: Element) {
  const results = await axe.run(node, {
    // jsdom has no layout engine; colour-contrast is verified in contrast.test.ts.
    rules: { 'color-contrast': { enabled: false } },
  })
  expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([])
}

describe('accessibility (FE-14, NFR-007)', () => {
  const fetchMock = vi.fn()

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock)
    fetchMock.mockReset()
    fetchMock.mockResolvedValue(jsonResponse(sampleSheet))
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    window.history.replaceState(null, '', '/')
  })

  it('the home view with a rendered character sheet has no axe violations', async () => {
    window.history.replaceState(null, '', '/?u=octocat')
    const { container } = renderWithClient(<App />)
    await screen.findByRole('region', { name: /character sheet for octocat/i })
    await expectNoViolations(container)
  })

  it('the "how scores work" view has no axe violations', async () => {
    window.history.replaceState(null, '', '/?view=about')
    const { container } = renderWithClient(<App />)
    await screen.findByRole('heading', { name: /how scores work/i })
    await expectNoViolations(container)
  })

  it('a legacy ?view=share link (now the interactive home) has no axe violations', async () => {
    window.history.replaceState(null, '', '/?u=octocat&view=share')
    const { container } = renderWithClient(<App />)
    await screen.findByRole('region', { name: /character sheet for octocat/i })
    await expectNoViolations(container)
  })
})
