import { useSearchParams } from './app/url'
import { VersionBadge } from './app/VersionBadge'
import { HomePage } from './pages/HomePage'
import { SharePage } from './pages/SharePage'

export default function App() {
  const params = useSearchParams()
  const username = params.get('u') ?? ''
  const isShare = params.get('view') === 'share' && username.length > 0

  return (
    <div className="min-h-screen">
      <main className="mx-auto max-w-3xl p-6">
        <header className="mb-6 text-center">
          <h1 className="jrpg-title font-pixel text-4xl">Rolls &amp; Repos</h1>
          <p className="jrpg-subtitle mt-1 text-sm">A GitHub profile, rolled as a D&amp;D character.</p>
        </header>
        {isShare ? (
          <SharePage username={username} />
        ) : (
          <HomePage initialUsername={username} />
        )}
      </main>
      <VersionBadge />
    </div>
  )
}
