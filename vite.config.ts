/// <reference types="vitest/config" />
import { type Plugin, defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { headersFile, metaCsp } from './src/security/csp'

// FE-13 — inject the strict CSP at build time only (dev needs inline for HMR):
//  • a <meta http-equiv> tag for the directives meta supports, and
//  • a generated _headers file carrying the full policy incl. frame-ancestors
//    (header-only) plus defence-in-depth headers, for the static host.
function cspPlugin(apiOrigin?: string): Plugin {
  return {
    name: 'rnr-csp',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler() {
        return [
          {
            tag: 'meta',
            attrs: { 'http-equiv': 'Content-Security-Policy', content: metaCsp(apiOrigin) },
            injectTo: 'head-prepend',
          },
        ]
      },
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: '_headers', source: headersFile(apiOrigin) })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const apiOrigin = env.VITE_API_BASE_URL || undefined

  return {
    plugins: [react(), tailwindcss(), cspPlugin(apiOrigin)],
    server: {
      // Dev-only: proxy the API under /api so the browser only ever makes a
      // same-origin call (no CORS). Matches the .env.example recommendation;
      // in prod the real origin comes from VITE_API_BASE_URL + CSP connect-src.
      proxy: {
        '/api': { target: 'http://localhost:5231', changeOrigin: true },
      },
    },
    build: {
      // SEC-019: no source maps in the production bundle.
      sourcemap: false,
    },
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: ['./src/test/setup.ts'],
      css: true,
      coverage: {
        provider: 'v8',
        include: ['src/**/*.{ts,tsx}'],
        exclude: [
          'src/**/*.test.{ts,tsx}',
          'src/test/**',
          'src/api/types.ts',
          'src/main.tsx',
          'src/vite-env.d.ts',
        ],
      },
    },
  }
})
