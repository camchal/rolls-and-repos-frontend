/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of the backend API. Empty ⇒ same origin. Non-secret (NFR-002). */
  readonly VITE_API_BASE_URL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

/** App version, injected at build time from package.json via Vite `define`. */
declare const __APP_VERSION__: string
