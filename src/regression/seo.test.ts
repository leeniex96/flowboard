/** Locks in the SEO / GEO work: landing metadata, structured data, crawler rules and headers. */
import { describe, expect, it } from 'vitest'
import landing from '../../index.html?raw'
import appHtml from '../../app/index.html?raw'
import vercel from '../../vercel.json'
import { seoFiles } from '../../vite.config'

const parse = (html: string) => new DOMParser().parseFromString(html, 'text/html')
const doc = parse(landing)
const meta = (sel: string) => doc.querySelector(sel)?.getAttribute('content') ?? doc.querySelector(sel)?.getAttribute('href')

describe('landing page', () => {
  it('has a descriptive title, description and canonical on the configurable site URL', () => {
    expect(doc.title).toMatch(/FlowBoard/)
    expect(meta('meta[name="description"]')!.length).toBeGreaterThan(60)
    expect(meta('link[rel="canonical"]')).toBe('%SITE_URL%/')
    expect(doc.documentElement.lang).toBe('en')
  })

  it('has complete Open Graph and Twitter cards', () => {
    for (const p of ['og:title', 'og:description', 'og:image', 'og:url', 'og:type']) {
      expect(meta(`meta[property="${p}"]`), p).toBeTruthy()
    }
    expect(meta('meta[name="twitter:card"]')).toBe('summary_large_image')
    expect(meta('meta[property="og:image:alt"]')).toBeTruthy()
  })

  it('is statically rendered with one h1, a main landmark, a skip link and a link into /app/', () => {
    expect(doc.querySelectorAll('h1')).toHaveLength(1)
    expect(doc.querySelector('main#main')).not.toBeNull()
    expect(doc.querySelector('a.skip-link')?.getAttribute('href')).toBe('#main')
    expect(doc.querySelector('a[href="/app/"]')).not.toBeNull()
    expect(doc.querySelector('script[type="module"]')).toBeNull() // no JS needed to read it
  })

  it('embeds valid JSON-LD for WebSite, SoftwareApplication and FAQPage', () => {
    const raw = doc.querySelector('script[type="application/ld+json"]')!.textContent!
    const graph = JSON.parse(raw)['@graph'] as { '@type': string; mainEntity?: unknown[] }[]
    expect(graph.map((n) => n['@type'])).toEqual(['WebSite', 'SoftwareApplication', 'FAQPage'])
    expect(graph[2].mainEntity!.length).toBeGreaterThanOrEqual(4)
  })

  it('FAQ markup and structured data stay in sync', () => {
    const graph = JSON.parse(doc.querySelector('script[type="application/ld+json"]')!.textContent!)['@graph']
    const asked = graph[2].mainEntity.map((q: { name: string }) => q.name)
    const shown = [...doc.querySelectorAll('dl.faq dt')].map((e) => e.textContent)
    expect(shown).toEqual(asked)
  })
})

describe('app shell', () => {
  const app = parse(appHtml)
  it('is kept out of search indexes', () => {
    expect(app.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex, nofollow')
  })
  it('mounts the React app in #root', () => {
    expect(app.querySelector('#root')).not.toBeNull()
    expect(app.querySelector('script[type="module"]')?.getAttribute('src')).toBe('/src/main.tsx')
  })
})

describe('generated crawler files', () => {
  const emitted: Record<string, string> = {}
  const plugin = seoFiles('https://flowboard.test') as unknown as {
    transformIndexHtml: (html: string) => string
    generateBundle: (this: { emitFile: (f: { fileName: string; source: string }) => void }) => void
  }
  plugin.generateBundle.call({ emitFile: (f) => void (emitted[f.fileName] = f.source) })

  it('substitutes %SITE_URL% everywhere in the HTML', () => {
    const out = plugin.transformIndexHtml(landing)
    expect(out).not.toContain('%SITE_URL%')
    expect(out).toContain('https://flowboard.test/og-image.png')
  })

  it('robots.txt hides /app/ from every crawler (including AI bots) and links the sitemap', () => {
    const robots = emitted['robots.txt']
    expect(robots).toContain('Sitemap: https://flowboard.test/sitemap.xml')
    const groups = robots.trim().split(/\n\n/)
    for (const bot of ['*', 'GPTBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended']) {
      const g = groups.find((x) => x.startsWith(`User-agent: ${bot}\n`))
      expect(g, bot).toBeDefined()
      expect(g).toContain('Allow: /')
      expect(g).toContain('Disallow: /app/')
    }
  })

  it('sitemap lists only the public landing page', () => {
    expect(emitted['sitemap.xml']).toContain('<loc>https://flowboard.test/</loc>')
    expect(emitted['sitemap.xml']).not.toContain('/app/')
  })

  it('llms.txt describes the product and points at the site', () => {
    expect(emitted['llms.txt']).toMatch(/^# FlowBoard/)
    expect(emitted['llms.txt']).toContain('https://flowboard.test/')
  })
})

describe('vercel.json headers', () => {
  const headersFor = (source: string) =>
    Object.fromEntries(vercel.headers.find((h) => h.source === source)!.headers.map((h) => [h.key, h.value]))

  it('sets security headers on every route', () => {
    expect(headersFor('/(.*)')).toMatchObject({
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
    })
  })
  it('sends noindex for /app/ and long-lived caching for hashed assets', () => {
    expect(headersFor('/app/(.*)')['X-Robots-Tag']).toBe('noindex, nofollow')
    expect(headersFor('/assets/(.*)')['Cache-Control']).toContain('immutable')
  })
})
