import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../services/api'
import SEO from '../components/SEO'
import ProjectPreview from '../components/ProjectPreview'
import { projectLinks } from '../utils/helpers'

export default function ProjectDetail() {
  const { id } = useParams()
  const [project, setProject] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    setProject(null)
    setError('')
    api.get(`/projects/${id}`).then(response => {
      if (active) setProject(response.data.project)
    }).catch(failure => {
      if (active) setError(failure.response?.status === 404 ? 'This project could not be found.' : 'Could not load this project. Try again.')
    })
    return () => { active = false }
  }, [id])

  return (
    <article className="max-w-5xl mx-auto px-6 pt-36 pb-24 min-h-screen">
      <Link to="/#projects" className="text-sm font-medium underline underline-offset-4">Back to projects</Link>
      {error && <p className="mt-12">{error}</p>}
      {!error && !project && <p className="mt-12" role="status">Loading project…</p>}
      {project && <>
        <SEO title={project.title} description={project.description} image={project.screenshots?.[0]} />
        <h1 className="mt-12 text-5xl md:text-7xl">{project.title}</h1>
        <p className="mt-6 max-w-2xl text-xl">{project.description}</p>
        <div className="mt-10"><ProjectPreview key={project._id} project={project} /></div>
        <div className="mt-12 flex flex-wrap gap-3">{project.technologies?.map(technology => <span key={technology} className="border border-current rounded-full px-4 py-1 text-sm">{technology}</span>)}</div>
        {project.longDescription && <div className="mt-12 max-w-3xl whitespace-pre-line leading-relaxed">{project.longDescription}</div>}
        <div className="mt-10 flex gap-6 flex-wrap">
          {projectLinks(project.githubUrls, project.githubUrl).map(url => <a key={url} href={url} target="_blank" rel="noreferrer" className="underline underline-offset-4">Source code</a>)}
        </div>
      </>}
    </article>
  )
}
