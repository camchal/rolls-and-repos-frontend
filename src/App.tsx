import { useSearchParams } from './app/url'
import { VersionBadge } from './app/VersionBadge'
import { HomePage } from './pages/HomePage'
import { SharePage } from './pages/SharePage'

export default function App() {
  const params = useSearchParams()
  const username = params.get('u') ?? ''
  const isShare = params.get('view') === 'share' && username.length > 0

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <main className="mx-auto max-w-3xl p-6">
        <header className="mb-6">
          <h1 className="text-3xl font-bold">Rolls &amp; Repos</h1>
          <p className="text-sm text-slate-500">A GitHub profile, rolled as a D&amp;D character.</p>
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
