import { setQuery, useSearchParams } from './app/url'
import { VersionBadge } from './app/VersionBadge'
import { AboutPage } from './pages/AboutPage'
import { HomePage } from './pages/HomePage'
import { SharePage } from './pages/SharePage'

export default function App() {
  const params = useSearchParams()
  const username = params.get('u') ?? ''
  const view = params.get('view')
  const isAbout = view === 'about'
  const isShare = view === 'share' && username.length > 0

  return (
    <div className="min-h-screen">
      <main className="mx-auto max-w-3xl p-6">
        <header className="mb-6 text-center">
          <div className="chrome-masthead">
            {/* Served from public/ (not imported) so it stays a same-origin file the
                strict CSP allows via img-src 'self' - a small import would be inlined as
                a data: URI and blocked. Mirrors the self-hosted fonts. */}
            <img className="chrome-octo" src="/octocat-die.png" alt="" aria-hidden="true" />
            <div>
              <h1 className="chrome-title">
                Rolls <span className="amp">&amp;</span> Repos
              </h1>
              <p className="chrome-subtitle">A GitHub profile, rolled as a D&amp;D character</p>
            </div>
          </div>
          {!isAbout && (
            <div className="mt-3 flex justify-center gap-4 text-xs">
              <button
                type="button"
                className="chrome-link"
                onClick={() => setQuery({ view: 'about' })}
              >
                How scores work
              </button>
            </div>
          )}
        </header>
        {isAbout ? (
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
