import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { SITE } from '../utils/constants'

const DEFAULT_TITLE = `${SITE.name} | Vêtements et chaussures en ligne au Maroc`

// Pages qui ne doivent jamais apparaître dans Google
const PRIVATE_PATHS = ['/admin', '/cart', '/checkout', '/order-success', '/search']
const isPrivate = (pathname) => PRIVATE_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`))

function upsertMeta(attr, key, content) {
  let element = document.head.querySelector(`meta[${attr}="${key}"]`)

  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attr, key)
    document.head.appendChild(element)
  }

  element.setAttribute('content', content)
}

function upsertCanonical(href) {
  let element = document.head.querySelector('link[rel="canonical"]')

  if (!element) {
    element = document.createElement('link')
    element.setAttribute('rel', 'canonical')
    document.head.appendChild(element)
  }

  element.setAttribute('href', href)
}

const clean = (text, max) => String(text ?? '').replace(/\s+/g, ' ').trim().slice(0, max)

// Utilisation : useSeo({ title: product.name, description, image, type: 'product' })
// Appelé par chaque page : sans argument, il applique les valeurs par défaut du site.
export function useSeo({ title, description, image, type = 'website', noindex = false } = {}) {
  const { pathname } = useLocation()

  useEffect(() => {
    const fullTitle = title ? `${title} | ${SITE.name}` : DEFAULT_TITLE
    const text = clean(description || SITE.description, 160)
    // Canonical : sans paramètres (?size=M, ?page=2...), pour éviter les doublons dans Google
    const url = `${window.location.origin}${pathname}`
    const picture = new URL(image || '/og-default.jpg', window.location.origin).href

    document.title = fullTitle
    upsertMeta('name', 'description', text)
    upsertMeta('name', 'robots', noindex || isPrivate(pathname) ? 'noindex, nofollow' : 'index, follow')
    upsertMeta('property', 'og:type', type)
    upsertMeta('property', 'og:site_name', SITE.name)
    upsertMeta('property', 'og:locale', 'fr_MA')
    upsertMeta('property', 'og:title', fullTitle)
    upsertMeta('property', 'og:description', text)
    upsertMeta('property', 'og:url', url)
    upsertMeta('property', 'og:image', picture)
    upsertMeta('name', 'twitter:card', 'summary_large_image')
    upsertCanonical(url)
  }, [title, description, image, type, noindex, pathname])
}