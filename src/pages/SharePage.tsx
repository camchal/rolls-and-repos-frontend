// FE-12 - the shareable, read-only view (FR-032, NFR-009). No form, no auth; it just
// renders the character for the username carried in the URL, with a way back home.

import { setQuery } from '../app/url'
import { CharacterResult } from '../features/character/CharacterResult'

interface SharePageProps {
  username: string
}

export function SharePage({ username }: SharePageProps) {
  return (
    <div className="flex flex-col gap-6">
      <p className="text-slate-600">A shared Rolls &amp; Repos character.</p>
      <CharacterResult username={username} />
      <button
        type="button"
        onClick={() => {
          setQuery({})
        }}
        className="self-start text-sm font-medium text-slate-700 underline"
      >
        ← Look up another
      </button>
    </div>
  )
}
