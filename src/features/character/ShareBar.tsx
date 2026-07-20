// FR-032 - share the result via a copyable read-only link. No auth, no state change.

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
        className="chrome-input"
      />
      <button
        type="button"
        onClick={copy}
        className="chrome-button"
      >
        {copied ? 'Copied!' : 'Copy link'}
      </button>
    </div>
  )
}
