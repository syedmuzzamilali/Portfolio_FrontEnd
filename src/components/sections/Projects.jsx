import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Monitor } from 'lucide-react'
import UnifiedModal from '../UnifiedModal'
import LazyImage from '../LazyImage'
import { projectLinks } from '../../utils/helpers'

function categoryOf(project) {
  return project.category?.toLowerCase() || 'personal'
}

function ProjectCard({ project, onPreview, activeSkills }) {
  const [liveUrl] = projectLinks(project.liveUrls, project.liveUrl)
  const screenshot = project.screenshots?.find(Boolean)
  const candidates = project.featuredTechnologies?.length ? project.featuredTechnologies : project.technologies
  const technologies = [...new Set((candidates || []).filter(name => !activeSkills.size || activeSkills.has(name)))].slice(0, 3)

  return (
    <article className="project-card flex min-w-0 flex-col overflow-hidden rounded-2xl border border-ink/15 bg-white shadow-soft dark:border-white/15 dark:bg-surface-dark">
      <button type="button" onClick={onPreview} aria-label={`Preview ${project.title}`} className="group relative block aspect-[16/10] w-full overflow-hidden bg-paper focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 dark:bg-paper-dark">
        {screenshot ? (
          <LazyImage src={screenshot} alt={`${project.title} screenshot`} className="h-full w-full" imgClassName="object-cover object-top" />
        ) : (
          <span className="flex h-full items-center justify-center gap-2 text-sm font-semibold text-gray dark:text-gray-dark">
            <Monitor size={19} aria-hidden="true" />{liveUrl ? 'Explore live preview' : 'Project details'}
          </span>
        )}
        {screenshot && <span className="absolute bottom-3 right-3 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-ink shadow">Preview</span>}
      </button>
      <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
        <p className="text-xs font-bold capitalize text-gray dark:text-gray-dark">{categoryOf(project).replaceAll('-', ' ')}</p>
        <h3 className="font-serif text-2xl font-semibold leading-tight sm:text-3xl">{project.title}</h3>
        <p className="line-clamp-3 flex-1 text-sm leading-relaxed text-ink/80 dark:text-ink-dark/80">{project.description}</p>
        {technologies.length > 0 && (
          <ul aria-label="Technologies" className="flex flex-wrap gap-2">
            {technologies.map(name => <li key={name} className="rounded-full bg-paper px-2.5 py-1 text-xs font-medium text-gray dark:bg-paper-dark dark:text-gray-dark">{name}</li>)}
          </ul>
        )}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-ink/10 pt-3 text-sm font-semibold dark:border-white/10">
          <Link to={`/work/${project._id}`} className="inline-flex min-h-10 items-center gap-1.5 underline underline-offset-4" aria-label={`View case study for ${project.title}`}>View case study <ArrowUpRight size={15} aria-hidden="true" /></Link>
          {liveUrl && <a href={liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-1.5 text-gray underline underline-offset-4 dark:text-gray-dark">Open live site <ArrowUpRight size={15} aria-hidden="true" /></a>}
        </div>
      </div>
    </article>
  )
}

export default function Projects({ data, skills = [] }) {
  const [filter, setFilter] = useState('all')
  const [showAll, setShowAll] = useState(false)
  const [preview, setPreview] = useState(() => ({
    id: new URLSearchParams(window.location.search).get('project'),
    startLive: false
  }))
  if (!data?.length) return null

  const ordered = [...data].sort((left, right) => Number(Boolean(right.featured)) - Number(Boolean(left.featured)))
  const activeSkills = new Set(skills.map(skill => skill?.name).filter(Boolean))
  const categories = [...new Set(ordered.map(categoryOf))]
  const activeFilter = categories.includes(filter) ? filter : 'all'
  const matches = activeFilter === 'all' ? ordered : ordered.filter(project => categoryOf(project) === activeFilter)
  const visible = showAll ? matches : matches.slice(0, 3)
  const expanded = ordered.find(project => project._id === preview.id)

  return (
    <section className="mx-auto max-w-[1400px] px-5 py-10 sm:px-8 sm:py-14 lg:px-12 lg:py-20">
      <h2 className="mb-6 font-serif text-4xl font-semibold tracking-tight sm:text-5xl lg:mb-8 lg:text-6xl">Selected work</h2>
      {categories.length > 1 && ordered.length > 3 && (
        <div role="group" aria-label="Filter by project category" className="mb-5 flex flex-wrap gap-2">
          {['all', ...categories].map(category => (
            <button key={category} type="button" aria-pressed={activeFilter === category}
              onClick={() => { setFilter(category); setShowAll(false) }}
              className={`min-h-10 rounded-full border border-ink/20 px-4 text-sm font-semibold capitalize dark:border-white/25 ${activeFilter === category ? 'bg-ink text-paper dark:bg-ink-dark dark:text-paper-dark' : 'bg-white text-gray dark:bg-surface-dark dark:text-gray-dark'}`}>
              {category === 'all' ? 'All projects' : category.replaceAll('-', ' ')}
            </button>
          ))}
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {visible.map(project => <ProjectCard key={project._id} project={project} activeSkills={activeSkills} onPreview={() => setPreview({ id: project._id, startLive: !project.screenshots?.some(Boolean) })} />)}
      </div>
      {matches.length > 3 && (
        <button type="button" className="btn-secondary mt-6" aria-expanded={showAll} onClick={() => setShowAll(value => !value)}>
          {showAll ? 'Show selected projects' : `Show all ${matches.length} projects`}
        </button>
      )}
      <UnifiedModal data={expanded} type="project" isOpen={Boolean(expanded)} startLivePreview={preview.startLive} onClose={() => setPreview({ id: null, startLive: false })} />
    </section>
  )
}
