// FE-9 — the assigned character class (FR-020) as a gilded JRPG banner. Escaped JSX
// text only (SEC-015); the class string comes from the backend and is rendered as text.

interface ClassBadgeProps {
  characterClass: string
}

export function ClassBadge({ characterClass }: ClassBadgeProps) {
  return <span className="jrpg-class font-pixel">{characterClass}</span>
}
