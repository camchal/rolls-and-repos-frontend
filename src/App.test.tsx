import { render, screen } from '@testing-library/react'
import App from './App'

describe('App (scaffold smoke test)', () => {
  it('renders the app heading', () => {
    render(<App />)
    expect(
      screen.getByRole('heading', { name: /rolls & repos/i }),
    ).toBeInTheDocument()
  })
})
