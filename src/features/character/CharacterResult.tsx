// Maps the useCharacter query states to UI (FR-002/003/040). Shared by both pages.
// Error copy is our own friendly text keyed on the outcome — we never render the
// backend's ProblemDetails body (SEC-021); JSX escapes everything regardless.

import { ApiError } from '../../api/client'
import { useCharacter } from '../../api/useCharacter'
import { CharacterSheet } from './CharacterSheet'

function messageForError(error: ApiError | null): string {
  switch (error?.kind) {
    case 'not_found':
      return "We couldn't find a GitHub user by that name — check the spelling and try again."
    case 'unavailable':
      return 'GitHub is unavailable right now. Please try again in a moment.'
    case 'invalid':
      return "That isn't a valid GitHub username."
    case 'network':
      return 'Could not reach the server. Check your connection and try again.'
    default:
      return 'Something went wrong generating this character. Please try again.'
  }
}

interface CharacterResultProps {
  username: string
}

export function CharacterResult({ username }: CharacterResultProps) {
  const { data, error, isError, isPending } = useCharacter(username)

  if (!username) return null
  if (isPending) {
    return (
      <p role="status" className="font-pixel text-slate-300">
        Rolling the dice for {username}…
      </p>
    )
  }
  if (isError) {
    return (
      <p role="alert" className="text-slate-200">
        {messageForError(error)}
      </p>
    )
  }
  if (!data) return null
  return <CharacterSheet sheet={data} />
}
