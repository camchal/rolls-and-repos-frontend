// Maps the useCharacter query states to UI (FR-002/003/040). Shared by both pages.
// Error copy is our own friendly text keyed on the outcome - we never render the
// backend's ProblemDetails body (SEC-021); JSX escapes everything regardless.

import { ApiError } from '../../api/client'
import { useCharacter } from '../../api/useCharacter'
import { CharacterSheet } from './CharacterSheet'

function messageForError(error: ApiError | null): string {
  switch (error?.kind) {
    case 'not_found':
      return "We couldn't find a GitHub user by that name - check the spelling and try again."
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
    // The summoning: an animated green sigil draws itself around a stone d20 while the
    // request is in flight (docs/crypt-redesign.md section 4b). The visual is decorative
    // (aria-hidden); the role="status" text remains the screen-reader channel. All
    // motion is CSS, gated behind prefers-reduced-motion.
    return (
      <div className="crypt-summon">
        <div className="crypt-summon__circle" aria-hidden="true">
          <svg className="crypt-summon__sigil" viewBox="0 0 128 128" role="presentation">
            <circle className="crypt-summon__sigil-ring" cx="64" cy="64" r="60" />
            <circle className="crypt-summon__sigil-ring" cx="64" cy="64" r="46" />
            <polygon
              className="crypt-summon__sigil-path"
              points="64,8 112.5,36 112.5,92 64,120 15.5,92 15.5,36"
              pathLength={1}
            />
            <polygon
              className="crypt-summon__sigil-path"
              points="64,20 102,42 102,86 64,108 26,86 26,42"
              pathLength={1}
            />
          </svg>
          <img className="crypt-summon__die" src="/sprites/d20.png" alt="" />
        </div>
        <p role="status" className="chrome-prompt">
          Summoning {username} from the crypt…
        </p>
      </div>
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
