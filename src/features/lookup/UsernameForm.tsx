import { type FormEvent, useId, useState } from 'react'
import { isValidUsername } from './username'

interface UsernameFormProps {
  /** Called with the trimmed, grammar-valid username on a successful submit. */
  onSubmit: (username: string) => void
  /** Disables the controls while a lookup is in flight. */
  isPending?: boolean
  /** Pre-fills the input (a shared link opens with the shared name carved in). */
  initialValue?: string
}

const INVALID_MESSAGE =
  'Enter a valid GitHub username: letters, numbers, or single hyphens, up to 39 characters.'

export function UsernameForm({ onSubmit, isPending = false, initialValue = '' }: UsernameFormProps) {
  const [value, setValue] = useState(initialValue)
  const [error, setError] = useState<string | null>(null)
  const inputId = useId()
  const errorId = useId()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = value.trim()
    if (!isValidUsername(trimmed)) {
      setError(INVALID_MESSAGE) // block-on-invalid: no request is made
      return
    }
    setError(null)
    onSubmit(trimmed)
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-2">
      <label htmlFor={inputId} className="chrome-label">
        GitHub username
      </label>
      <div className="flex gap-2">
        <input
          id={inputId}
          name="username"
          type="text"
          value={value}
          onChange={(event) => {
            setValue(event.target.value)
            if (error) setError(null)
          }}
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          maxLength={39}
          placeholder="carve a github username..."
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          disabled={isPending}
          className="chrome-input"
        />
        <button
          type="submit"
          disabled={isPending}
          className="chrome-button"
        >
          {isPending ? 'Summoning…' : 'Summon'}
        </button>
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-sm text-red-400">
          {error}
        </p>
      )}
    </form>
  )
}
