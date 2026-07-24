import { setQuery, useSearchParams } from './app/url'
import { VersionBadge } from './app/VersionBadge'
import { AboutPage } from './pages/AboutPage'
import { HomePage } from './pages/HomePage'

export default function App() {
  const params = useSearchParams()
  const username = params.get('u') ?? ''
  const view = params.get('view')
  const isAbout = view === 'about'
  // A shared link (?u=name, historically ?view=share) lands on the interactive home
  // page with the name pre-filled and already summoned - so "look up another" is just
  // the form sitting right there (FR-032).

  return (
    <div className="min-h-screen">
      {/* The crypt scene: torches, cobwebs and drifting dust. Purely decorative,
          fixed behind the content, never interactive. Sprites are baked same-origin
          PNGs (img-src 'self'); flicker/drift are CSS keyframes gated behind
          prefers-reduced-motion (NFR-007). */}
      <div className="crypt-scene" aria-hidden="true">
        <div className="crypt-scene__torch crypt-scene__torch--left" />
        <div className="crypt-scene__torch crypt-scene__torch--right" />
        <div className="crypt-scene__web crypt-scene__web--left" />
        <div className="crypt-scene__web crypt-scene__web--right" />
        <i className="crypt-scene__mote crypt-scene__mote--1" />
        <i className="crypt-scene__mote crypt-scene__mote--2" />
        <i className="crypt-scene__mote crypt-scene__mote--3" />
      </div>
      <main className="relative z-1 mx-auto max-w-3xl p-6">
        <header className="mb-6 text-center">
          <div className="chrome-masthead">
            {/* Served from public/ (not imported) so it stays a same-origin file the
                strict CSP allows via img-src 'self' - a small import would be inlined as
                a data: URI and blocked. Mirrors the self-hosted fonts. */}
            <img className="chrome-octo" src="/sprites/logo-d20.png" alt="" aria-hidden="true" />
            <div>
              <h1 className="chrome-title">
                Rolls <span className="amp">&amp;</span> Repos
              </h1>
              <p className="chrome-subtitle">A GitHub profile, raised as a D&amp;D character</p>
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
        {isAbout ? <AboutPage /> : <HomePage initialUsername={username} />}
        <footer className="chrome-foot">
          Crypt blueprints:{' '}
          <a
            href="https://github.com/camchal/rolls-and-repos-frontend"
            target="_blank"
            rel="noopener noreferrer"
          >
            frontend
          </a>{' '}
          &middot;{' '}
          <a
            href="https://github.com/camchal/rolls-and-repos-backend"
            target="_blank"
            rel="noopener noreferrer"
          >
            backend
          </a>
        </footer>
      </main>
      <VersionBadge />
    </div>
  )
}
