// FE-12 — the interactive lookup page (FR-001). Form + live result states; a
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
      <p className="text-slate-300">
        Enter a GitHub username to roll their D&amp;D character sheet.
      </p>
      <UsernameForm onSubmit={handleSubmit} isPending={isFetching && username.length > 0} />
      <RecentUsernames onSelect={handleSubmit} />
      {isSuccess && username.length > 0 && <ShareBar url={shareUrl(username)} />}
      <CharacterResult username={username} />
    </div>
  )
}
