/// <reference types="vitest/config" />
import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * Deploy settings come from the environment so the same build works at a domain root
 * or under a GitHub Pages project path (e.g. /portfolio/).
 * BASE_PATH: path the site is served from. SITE_URL: absolute origin + path, for social cards.
 */
function siteUrlInHtml(siteUrl: string): Plugin {
  return {
    name: 'site-url-in-html',
    transformIndexHtml: (html) => html.replaceAll('__SITE_URL__', siteUrl),
  }
}

export default defineConfig(({ mode }) => {
  // Empty prefix: read plain environment variables too, not only VITE_*.
  const env = loadEnv(mode, '.', '')
  return {
    base: env.BASE_PATH || '/',
    plugins: [react(), siteUrlInHtml((env.SITE_URL ?? '').replace(/\/$/, ''))],
    test: {
      environment: 'node',
      include: ['src/**/*.test.ts'],
    },
  }
})
