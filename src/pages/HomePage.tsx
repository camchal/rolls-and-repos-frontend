// FE-12 - the interactive lookup page (FR-001). Form + live result states; a
// successful lookup exposes a shareable link (FR-032). Anonymous, no auth (NFR-009).

import { useState } from 'react'
import { useCharacter } from '../api/useCharacter'
import { addRecentUsername } from '../app/recentUsernames'
import { setQuery, shareUrl } from '../app/url'
import { DevScenarioPicker } from '../dev/DevScenarioPicker'
import { CharacterResult } from '../features/character/CharacterResult'
import { ShareBar } from '../features/character/ShareBar'
import { RecentUsernames } from '../features/lookup/RecentUsernames'
import { UsernameForm } from '../features/lookup/UsernameForm'

interface HomePageProps {
  initialUsername?: string
}

/** Pre-rolled example characters (docs/crypt-redesign.md section 4a): one click shows a
 *  first-time visitor a full sheet. Plain usernames fed into the existing lookup. */
const KNOWN_HAUNTS = ['torvalds', 'gaearon']

export function HomePage({ initialUsername = '' }: HomePageProps) {
  const [username, setUsername] = useState(initialUsername)
  const { isFetching, isSuccess } = useCharacter(username)

  function handleSubmit(value: string) {
    setUsername(value)
    setQuery({ u: value }) // bookmarkable / shareable
    addRecentUsername(value) // session recents (dev @mock: keys are ignored by the store)
  }

  return (
    <div className="flex flex-col gap-6">
      {import.meta.env.DEV && <DevScenarioPicker onSelect={handleSubmit} />}
      <p className="chrome-prompt">
        Speak a name, and the crypt will raise it.
      </p>
      <UsernameForm
        onSubmit={handleSubmit}
        isPending={isFetching && username.length > 0}
        initialValue={initialUsername}
      />
      <div className="flex flex-wrap items-center gap-2" aria-label="Example characters">
        <span className="chrome-label">Known haunts</span>
        {KNOWN_HAUNTS.map((name) => (
          <button key={name} type="button" className="chrome-chip" onClick={() => handleSubmit(name)}>
            {name}
          </button>
        ))}
      </div>
      <RecentUsernames onSelect={handleSubmit} />
      {isSuccess && username.length > 0 && <ShareBar url={shareUrl(username)} />}
      <CharacterResult username={username} />
      {/* The keeper's credit: clicking the name summons the maintainer's own sheet. */}
      <p className="crypt-keeper">
        This crypt is raised and kept by{' '}
        <button
          type="button"
          className="crypt-keeper__name"
          title="Summon the keeper's character sheet"
          onClick={() => handleSubmit('camchal')}
        >
          camchal
        </button>
        , resident necromancer.
      </p>
    </div>
  )
}
