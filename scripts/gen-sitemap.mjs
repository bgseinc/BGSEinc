// Builds public/sitemap.xml from the site's own data, so new Journal posts and services are never missed.
// Runs automatically before `npm run build` (see "prebuild" in package.json).
import { readFileSync, writeFileSync } from 'node:fs'

const BASE = 'https://www.bgseinc.com'
const posts = readFileSync(new URL('../src/data/posts.ts', import.meta.url), 'utf8')
const services = readFileSync(new URL('../src/data/services.ts', import.meta.url), 'utf8')

const pages = ['/', '/services', '/portfolio', '/about', '/blog', '/contact']
const serviceSlugs = [...services.matchAll(/^\s{4}slug: '([^']+)'/gm)].map((m) => m[1])
const postEntries = [...posts.matchAll(/^\s{4}slug: '([^']+)',[\s\S]*?\n\s{4}date: '(\d{4}-\d{2}-\d{2})'/gm)].map((m) => ({
  slug: m[1],
  date: m[2],
}))

const latest = postEntries.map((p) => p.date).sort().pop()
const urls = [
  ...pages.map((p) => `  <url><loc>${BASE}${p === '/' ? '/' : p}</loc>${p === '/' || p === '/blog' ? `<lastmod>${latest}</lastmod>` : ''}</url>`),
  ...serviceSlugs.map((s) => `  <url><loc>${BASE}/services/${s}</loc></url>`),
  ...postEntries.map((p) => `  <url><loc>${BASE}/blog/${p.slug}</loc><lastmod>${p.date}</lastmod></url>`),
]

writeFileSync(
  new URL('../public/sitemap.xml', import.meta.url),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
)
console.log(`sitemap: ${urls.length} URLs (${postEntries.length} posts, ${serviceSlugs.length} services)`)
