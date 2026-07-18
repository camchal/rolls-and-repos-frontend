// Session recents (FR-001 convenience): clickable chips of recently-rolled usernames so
// they don't have to be retyped. One click re-runs that lookup. Renders nothing until
// there's at least one. JRPG-chip styling via classes only (SEC-018).

import { useRecentUsernames } from '../../app/recentUsernames'

interface RecentUsernamesProps {
  onSelect: (username: string) => void
}

export function RecentUsernames({ onSelect }: RecentUsernamesProps) {
  const recents = useRecentUsernames()
  if (recents.length === 0) return null

  return (
    <div className="flex flex-wrap items-center gap-2" aria-label="Recent usernames">
      <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">Recent</span>
      {recents.map((name) => (
        <button key={name} type="button" className="jrpg-chip font-pixel" onClick={() => onSelect(name)}>
          {name}
        </button>
      ))}
    </div>
  )
}
