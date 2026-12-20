// Helper functions for the frontend
export const getApiBaseUrl = () => {
  // In production, this would be the actual API URL
  // For development, it uses the relative path
  return window.location.origin;
};

export function projectLinks(urls, legacyUrl) {
  function validUrls(values) {
    return [...new Set(values.filter(value => {
      if (typeof value !== 'string') return false
      try {
        return ['https:', 'http:'].includes(new URL(value).protocol)
      } catch {
        return false
      }
    }))]
  }

  const links = validUrls(Array.isArray(urls) ? urls : [])
  return links.length ? links : validUrls([legacyUrl])
}
