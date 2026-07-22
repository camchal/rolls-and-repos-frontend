// FE-11 - hardened avatar rendering.
//
// The avatar URL is subject-controlled, so it passes safeAvatarUrl (https + GitHub
// CDN pin, SEC-016) before ever becoming an <img src>. When it fails the check we
// render an initial placeholder instead - never an unsafe URL. The <img> carries
// referrerpolicy="no-referrer" so the visitor's IP/URL isn't leaked to the CDN, and
// loading="lazy" (SEC-024), plus descriptive alt text (FR-031, NFR-007).

import { safeAvatarUrl } from '../../security/safeUrl'

interface AvatarProps {
  avatarUrl: string
  login: string
}

export function Avatar({ avatarUrl, login }: AvatarProps) {
  const safe = safeAvatarUrl(avatarUrl)

  if (!safe) {
    const initial = login.trim().slice(0, 1).toUpperCase() || '?'
    return (
      <div
        role="img"
        aria-label={`${login} avatar placeholder`}
        className="flex h-24 w-24 items-center justify-center rounded-full bg-slate-200 text-2xl font-bold text-slate-500"
      >
        {initial}
      </div>
    )
  }

  return (
    <img
      src={safe}
      alt={`${login}'s GitHub avatar`}
      width={96}
      height={96}
      loading="lazy"
      referrerPolicy="no-referrer"
      decoding="async"
      className="h-24 w-24 rounded-full"
    />
  )
}
