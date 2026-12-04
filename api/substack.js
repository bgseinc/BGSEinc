// Vercel serverless function: returns the latest posts from Brittany's Substack as JSON.
// Cached at the edge for an hour, so new Substack posts appear on the Journal page without a redeploy.
const FEED = 'https://bgsport.substack.com/feed'

const decode = (s) =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&#8217;/g, '’')
const strip = (s) => decode(s).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
const tag = (block, name) => {
  const m = block.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`))
  return m ? m[1] : ''
}

export function parseFeed(xml, limit = 3) {
  const items = xml.match(/<item>[\s\S]*?<\/item>/g) || []
  return items
    .slice(0, limit)
    .map((it) => {
      const link = strip(tag(it, 'link'))
      const img = it.match(/<enclosure[^>]*url="([^"]+)"/)
      return {
        title: strip(tag(it, 'title')),
        link,
        excerpt: strip(tag(it, 'description')).slice(0, 220),
        image: img ? decode(img[1]) : null,
      }
    })
    .filter((p) => p.title && /^https:\/\/([a-z0-9-]+\.)*substack\.com\//.test(p.link))
}

export default async function handler(req, res) {
  try {
    const r = await fetch(FEED, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; bgseinc.com)' } })
    if (!r.ok) throw new Error(`feed ${r.status}`)
    const posts = parseFeed(await r.text())
    res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400')
    res.status(200).json({ posts })
  } catch {
    res.setHeader('Cache-Control', 's-maxage=60')
    res.status(200).json({ posts: [] })
  }
}
