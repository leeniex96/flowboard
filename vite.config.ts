import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

const PLACEHOLDER_SITE_URL = 'https://flowboard.example'

/**
 * Fills %SITE_URL% in HTML and emits robots.txt, sitemap.xml and llms.txt, so the
 * production domain comes from VITE_SITE_URL instead of being hard-coded.
 */
export function seoFiles(siteUrl: string): Plugin {
  const AI_CRAWLERS = ['GPTBot', 'ChatGPT-User', 'OAI-SearchBot', 'ClaudeBot', 'Claude-User', 'PerplexityBot', 'Google-Extended']
  return {
    name: 'flowboard-seo-files',
    transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', siteUrl),
    generateBundle() {
      const robots = [
        'User-agent: *',
        'Allow: /',
        'Disallow: /app/',
        '',
        ...AI_CRAWLERS.flatMap((bot) => [`User-agent: ${bot}`, 'Allow: /', 'Disallow: /app/', '']),
        `Sitemap: ${siteUrl}/sitemap.xml`,
        '',
      ].join('\n')
      const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${siteUrl}/</loc>
    <lastmod>${new Date().toISOString().slice(0, 10)}</lastmod>
  </url>
</urlset>
`
      const llms = `# FlowBoard

> FlowBoard is a web-based Kanban board app. Users create boards, add cards, and move them through four columns: To Do, In Progress, In Review and Done. Each card has a name, description, assignee, High/Medium/Low priority and a due date.

## Key pages

- [FlowBoard home](${siteUrl}/): what FlowBoard does, features and FAQ
- [Sign in / sign up](${siteUrl}/app/): the app itself (requires an account; not indexable)
`
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots })
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap })
      this.emitFile({ type: 'asset', fileName: 'llms.txt', source: llms })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '')
  const siteUrl = (env.VITE_SITE_URL || PLACEHOLDER_SITE_URL).replace(/\/+$/, '')
  if (mode === 'production' && siteUrl === PLACEHOLDER_SITE_URL) {
    console.warn('\n[seo] VITE_SITE_URL is not set: canonical, sitemap and Open Graph URLs use a placeholder domain.\n')
  }
  return {
    plugins: [react(), seoFiles(siteUrl)],
    build: {
      rollupOptions: {
        input: {
          main: 'index.html',
          app: 'app/index.html',
        },
      },
    },
  }
})
