import { useState } from 'react'
import { ArrowUpRight, ImageOff } from 'lucide-react'
import { projectLinks } from '../utils/helpers'

function ProjectScreenshot({ url, alt }) {
  const [failed, setFailed] = useState(false)

  return failed ? (
    <div role="status" className="flex min-h-48 items-center justify-center gap-2 px-4 text-sm">
      <ImageOff size={18} aria-hidden="true" />
      Screenshot unavailable.
    </div>
  ) : (
    <img
      src={url}
      alt={alt}
      className="mx-auto block max-h-[70vh] w-full object-contain"
      decoding="async"
      onError={() => setFailed(true)}
    />
  )
}

export default function ProjectPreview({ project, startLive = false }) {
  const [selected, setSelected] = useState(0)
  const screenshots = [...new Set((project.screenshots || []).filter(Boolean))]
  const urls = projectLinks(project.liveUrls, project.liveUrl)
  const embeddableUrls = urls.filter(url => {
    const source = new URL(url)
    return source.protocol === 'https:' && source.origin !== window.location.origin && !source.username && !source.password
  })
  const [previewUrl, setPreviewUrl] = useState(() => startLive ? embeddableUrls[0] : '')
  const activeUrl = embeddableUrls.includes(previewUrl) ? previewUrl : ''
  const index = selected < screenshots.length ? selected : 0
  const screenshot = screenshots[index]

  if (!screenshot && !urls.length) return null

  return (
    <section aria-label="Website preview" className="overflow-hidden rounded-2xl border border-ink/15 bg-white dark:border-white/15 dark:bg-surface-dark">
      <div className="border-b border-ink/10 px-4 py-3 dark:border-white/10 sm:px-5">
        <h2 className="mb-2 text-sm font-semibold">{urls.length ? 'Website preview' : 'Website screenshots'}</h2>
        {urls.map((url, position) => (
          <div key={url} className="flex flex-wrap items-center gap-x-4 gap-y-2">
            {embeddableUrls.includes(url) && (
              <button type="button" aria-expanded={activeUrl === url} onClick={() => setPreviewUrl(activeUrl === url ? '' : url)}
                className="inline-flex min-h-10 items-center rounded-lg bg-ink px-3 text-sm font-semibold text-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 dark:bg-ink-dark dark:text-paper-dark">
                {activeUrl === url ? 'Close preview' : urls.length > 1 ? `Load live preview ${position + 1}` : 'Load live preview'}
              </button>
            )}
            <a href={url} target="_blank" rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-1 rounded-md text-sm font-semibold underline underline-offset-4 focus-visible:outline focus-visible:outline-2">
              {urls.length > 1 ? `Open live site ${position + 1}` : 'Open live site'}
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
        ))}
      </div>
      {activeUrl && (
        <div className="bg-paper/70 dark:bg-paper-dark">
          <p className="px-4 py-2 text-sm text-gray dark:text-gray-dark">If the preview is blank or limited, open the live site in a new tab.</p>
          <iframe key={activeUrl} src={activeUrl} title={`Live preview of ${project.title}`} sandbox="allow-scripts allow-forms allow-same-origin"
            // eslint-disable-next-line react/no-unknown-property -- Chromium supports a credentialless frame.
            credentialless=""
            referrerPolicy="no-referrer" className="block h-[min(70vh,42rem)] min-h-[18rem] w-full border-0 bg-white" />
        </div>
      )}
      {!activeUrl && screenshot && (
        <div className="bg-paper/70 dark:bg-paper-dark">
          <ProjectScreenshot key={screenshot} url={screenshot} alt={`${project.title} website screenshot ${index + 1}`} />
        </div>
      )}
      {!activeUrl && screenshots.length > 1 && (
        <div role="group" aria-label="Choose a screenshot" className="flex flex-wrap gap-2 border-t border-ink/10 p-3 dark:border-white/10">
          {screenshots.map((url, position) => (
            <button key={url} type="button" onClick={() => setSelected(position)}
              aria-label={`Show screenshot ${position + 1}`} aria-pressed={index === position}
              className={`h-12 w-20 overflow-hidden rounded-md border-2 focus-visible:outline focus-visible:outline-2 ${index === position ? 'border-current' : 'border-transparent'}`}>
              <img src={url} alt="" className="h-full w-full object-cover object-top" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
