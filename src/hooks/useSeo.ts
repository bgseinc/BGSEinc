import { useEffect } from 'react'
import { site } from '../data/site'

export type SeoOptions = {
  /** Social-share image: a site path ("/images/..") or a full URL. Defaults to the site card. */
  image?: string
  type?: 'website' | 'article'
  noindex?: boolean
  /** Structured data (schema.org) for this page. */
  jsonLd?: Record<string, unknown>
}

const DEFAULT_DESCRIPTION =
  'BG Sports Enterprises Inc. (BGSE) is an international sports branding agency. Since 2007 we have built global brands, partnerships and experiences for 600+ athletes, teams and brands. Creating opportunities beyond the game.'

/** Turn a site path into a full URL. Full URLs pass through untouched. */
export const absUrl = (u: string) => (/^https?:\/\//.test(u) ? u : `${site.url}${u.startsWith('/') ? '' : '/'}${u}`)

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function setCanonical(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!el) {
    el = document.createElement('link')
    el.rel = 'canonical'
    document.head.appendChild(el)
  }
  el.href = href
}

export function useSeo(title: string, description?: string, opts: SeoOptions = {}) {
  const { image, type = 'website', noindex = false, jsonLd } = opts
  const ld = jsonLd ? JSON.stringify(jsonLd) : ''

  useEffect(() => {
    const fullTitle = title ? `${title} | ${site.shortName}` : `${site.name} | ${site.tagline}`
    const desc = description || DEFAULT_DESCRIPTION
    const path = window.location.pathname.replace(/\/+$/, '') || '/'
    const url = absUrl(path)
    const img = absUrl(image || '/og-image.jpg')

    document.title = fullTitle
    setMeta('name', 'description', desc)
    setCanonical(url)

    setMeta('property', 'og:type', type)
    setMeta('property', 'og:url', url)
    setMeta('property', 'og:title', fullTitle)
    setMeta('property', 'og:description', desc)
    setMeta('property', 'og:image', img)
    setMeta('name', 'twitter:card', 'summary_large_image')
    setMeta('name', 'twitter:title', fullTitle)
    setMeta('name', 'twitter:description', desc)
    setMeta('name', 'twitter:image', img)

    if (noindex) setMeta('name', 'robots', 'noindex, follow')
    else document.head.querySelector('meta[name="robots"]')?.remove()

    let script: HTMLScriptElement | null = null
    if (ld) {
      script = document.createElement('script')
      script.type = 'application/ld+json'
      script.dataset.pageSeo = 'true'
      script.text = ld
      document.head.appendChild(script)
    }
    return () => {
      script?.remove()
    }
  }, [title, description, image, type, noindex, ld])
}
