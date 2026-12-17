import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../services/api'

export default function ProjectDetail() {
  const { id } = useParams()
  const [project, setProject] = useState(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    let active = true
    setProject(null)
    setError(false)
    api.get(`/projects/${id}`).then(response => {
      if (active) setProject(response.data.project)
    }).catch(() => { if (active) setError(true) })
    return () => { active = false }
  }, [id])

  return (
    <article className="max-w-5xl mx-auto px-6 pt-36 pb-24 min-h-screen">
      <Link to="/#projects" className="text-sm font-medium underline underline-offset-4">Back to projects</Link>
      {error && <p className="mt-12">This project could not be found.</p>}
      {!error && !project && <p className="mt-12" role="status">Loading project…</p>}
      {project && <>
        <h1 className="mt-12 text-5xl md:text-7xl">{project.title}</h1>
        <p className="mt-6 max-w-2xl text-xl">{project.description}</p>
        {project.screenshots?.[0] && <img className="mt-12 w-full rounded-2xl object-cover" src={project.screenshots[0]} alt={`${project.title} screenshot`} />}
        <div className="mt-12 flex flex-wrap gap-3">{project.technologies?.map(technology => <span key={technology} className="border border-current rounded-full px-4 py-1 text-sm">{technology}</span>)}</div>
        {project.longDescription && <div className="mt-12 max-w-3xl whitespace-pre-line leading-relaxed">{project.longDescription}</div>}
        <div className="mt-10 flex gap-6 flex-wrap">
          {(project.liveUrls?.length ? project.liveUrls : [project.liveUrl]).filter(Boolean).map(url => <a key={url} href={url} target="_blank" rel="noreferrer" className="underline underline-offset-4">Live project</a>)}
          {(project.githubUrls?.length ? project.githubUrls : [project.githubUrl]).filter(Boolean).map(url => <a key={url} href={url} target="_blank" rel="noreferrer" className="underline underline-offset-4">Source code</a>)}
        </div>
      </>}
    </article>
  )
}
