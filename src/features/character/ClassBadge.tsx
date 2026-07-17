// FE-9 — displays the assigned character class (FR-020). Escaped JSX text only
// (SEC-015); the class string comes from the backend and is rendered as text.

interface ClassBadgeProps {
  characterClass: string
}

export function ClassBadge({ characterClass }: ClassBadgeProps) {
  return (
    <span className="inline-flex items-center rounded-full bg-slate-800 px-3 py-1 text-sm font-semibold text-white">
      {characterClass}
    </span>
  )
}
