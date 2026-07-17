// A deliberately unobtrusive version marker (CONTRIBUTING.md). It sits near-invisible in
// the corner, darkens on hover, and its title tooltip shows the full version — so the
// build is always identifiable without cluttering the UI. Tailwind classes only, no
// inline style (SEC-018), so the strict CSP holds.

const version = __APP_VERSION__

export function VersionBadge() {
  return (
    <span
      className="fixed bottom-1 right-2 select-none font-mono text-[10px] text-slate-200 transition-colors hover:text-slate-600"
      title={`Rolls & Repos v${version}`}
      aria-label={`Application version ${version}`}
      data-testid="app-version"
    >
      v{version}
    </span>
  )
}
