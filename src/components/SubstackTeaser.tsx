import { useEffect, useState } from 'react'
import Reveal from './Reveal'
import { Eyebrow } from './ui'
import { ArrowRight } from './Icons'

type SubPost = { title: string; link: string; excerpt: string; image: string | null }
const SUBSTACK = 'https://bgsport.substack.com/'

// Shows the latest Substack posts as teasers. Renders nothing until posts load (or if the feed is unavailable).
export default function SubstackTeaser() {
  const [posts, setPosts] = useState<SubPost[]>([])

  useEffect(() => {
    let live = true
    fetch('/api/substack')
      .then((r) => (r.ok ? r.json() : { posts: [] }))
      .then((d: { posts?: SubPost[] }) => live && setPosts(Array.isArray(d.posts) ? d.posts : []))
      .catch(() => {})
    return () => {
      live = false
    }
  }, [])

  if (posts.length === 0) return null

  return (
    <section className="bg-ink py-20 text-white sm:py-24">
      <div className="container-x">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Eyebrow light>From the newsletter</Eyebrow>
            <h2 className="display mt-4 text-4xl sm:text-5xl">Our CEO, Brittany Gilman&rsquo;s Substack</h2>
          </div>
          <a href={SUBSTACK} target="_blank" rel="noreferrer" className="link-arrow text-sm uppercase tracking-[0.14em] text-white hover:text-brand">
            Subscribe <ArrowRight width={16} height={16} />
          </a>
        </Reveal>
        <div className="mt-12 grid gap-10 md:grid-cols-3">
          {posts.map((p, i) => (
            <Reveal key={p.link} delay={i * 80}>
              <a href={p.link} target="_blank" rel="noreferrer" className="group block">
                {p.image && (
                  <div className="img-zoom aspect-[16/10] overflow-hidden bg-ink-3">
                    <img src={p.image} alt="" loading="lazy" className="h-full w-full object-cover" />
                  </div>
                )}
                <h3 className={`display text-2xl transition-colors group-hover:text-brand ${p.image ? 'mt-5' : ''}`}>{p.title}</h3>
                {p.excerpt && <p className="mt-3 line-clamp-3 text-white/65">{p.excerpt}</p>}
                <span className="link-arrow mt-4 text-sm uppercase tracking-[0.14em] text-white/90 group-hover:text-brand">
                  Read on Substack <ArrowRight width={16} height={16} />
                </span>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
