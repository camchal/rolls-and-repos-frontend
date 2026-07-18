// FR-032 — share the result via a copyable read-only link. No auth, no state change.

import { useState } from 'react'

interface ShareBarProps {
  url: string
}

export function ShareBar({ url }: ShareBarProps) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="flex items-center gap-2">
      <label htmlFor="share-url" className="sr-only">
        Shareable link
      </label>
      <input
        id="share-url"
        type="text"
        readOnly
        value={url}
        className="flex-1 rounded border border-amber-500/40 bg-slate-900/70 px-2 py-1 text-sm text-slate-200"
      />
      <button
        type="button"
        onClick={copy}
        className="jrpg-class rounded px-3 py-1 text-sm font-semibold"
      >
        {copied ? 'Copied!' : 'Copy link'}
      </button>
    </div>
  )
}
