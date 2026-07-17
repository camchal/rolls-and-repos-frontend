import { screen } from '@testing-library/react'
import App from './App'
import { renderWithClient } from './test/utils'

describe('App (scaffold smoke test)', () => {
  it('renders the app heading and the lookup form', () => {
    renderWithClient(<App />)
    expect(
      screen.getByRole('heading', { name: /rolls & repos/i }),
    ).toBeInTheDocument()
    expect(screen.getByLabelText(/github username/i)).toBeInTheDocument()
  })
})
