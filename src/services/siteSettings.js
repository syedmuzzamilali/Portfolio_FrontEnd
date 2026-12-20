export function publishSiteSettings({ site, appearance, seo }) {
  const settings = { site, appearance, seo }
  window.__SITE_SETTINGS__ = settings

  const existing = document.querySelector('link[rel="icon"]')
  if (site?.faviconUrl) {
    const favicon = existing || document.createElement('link')
    favicon.rel = 'icon'
    favicon.href = site.faviconUrl
    document.head.append(favicon)
  } else {
    existing?.remove()
  }

  window.dispatchEvent(new CustomEvent('site-settings-updated', { detail: settings }))
}
