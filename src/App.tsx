import { setQuery, useSearchParams } from './app/url'
import { VersionBadge } from './app/VersionBadge'
import { AboutPage } from './pages/AboutPage'
import { HomePage } from './pages/HomePage'
import { SharePage } from './pages/SharePage'
import { ThemeGallery } from './themes/ThemeGallery'

export default function App() {
  const params = useSearchParams()
  const username = params.get('u') ?? ''
  const view = params.get('view')
  const isAbout = view === 'about'
  const isShare = view === 'share' && username.length > 0
  const isThemes = import.meta.env.DEV && view === 'themes' // dev-only design gallery

  return (
    <div className="min-h-screen">
      <main className="mx-auto max-w-3xl p-6">
        {!isThemes && (
          <header className="mb-6 text-center">
            <h1 className="jrpg-title font-pixel text-4xl">Rolls &amp; Repos</h1>
            <p className="jrpg-subtitle mt-1 text-sm">A GitHub profile, rolled as a D&amp;D character.</p>
            {!isAbout && (
              <div className="mt-2 flex justify-center gap-4 text-xs">
                <button
                  type="button"
                  className="text-slate-400 underline hover:text-slate-200"
                  onClick={() => setQuery({ view: 'about' })}
                >
                  How scores work
                </button>
                {import.meta.env.DEV && (
                  <button
                    type="button"
                    className="text-slate-400 underline hover:text-slate-200"
                    onClick={() => setQuery({ view: 'themes' })}
                  >
                    Theme gallery
                  </button>
                )}
              </div>
            )}
          </header>
        )}
        {isThemes ? (
          <ThemeGallery />
        ) : isAbout ? (
          <AboutPage />
        ) : isShare ? (
          <SharePage username={username} />
        ) : (
          <HomePage initialUsername={username} />
        )}
      </main>
      <VersionBadge />
    </div>
  )
}
