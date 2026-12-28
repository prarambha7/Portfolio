import { useState } from 'react'
import { ArrowUpRight, Plus } from 'lucide-react'
import ProjectPreview from '../components/ProjectPreview'
import { PROJECTS, type Project } from '../projects'

const filters = ['All', 'Client Work', 'Full Stack', 'Frontend']

function ProjectDetails({ project }: { project: Project }) {
  return (
    <details className="project">
      <summary>
        <span>{project.title}</span>
        <span className="category mono">{project.tag}</span>
        <span className="mono">{project.year ?? '—'}</span>
        <Plus size={21} aria-hidden="true" />
      </summary>
      <div className="details">
        <ProjectPreview project={project} />
        <div>
          <p>{project.description}</p>
          {project.tech.length > 0 && <p className="tech">{project.tech.join(' · ')}</p>}
          <ul>{project.features.map(feature => <li key={feature}>{feature}</li>)}</ul>
          <div className="actions">
            {project.live && (
              <a href={project.live} target="_blank" rel="noreferrer" className="text-link">
                Visit site <ArrowUpRight size={18} />
              </a>
            )}
            {project.github && (
              <a href={project.github} target="_blank" rel="noreferrer" className="text-link">
                GitHub profile <ArrowUpRight size={18} />
              </a>
            )}
          </div>
        </div>
      </div>
    </details>
  )
}

export default function Projects() {
  const [active, setActive] = useState('All')
  const filtered = PROJECTS.filter(p => active === 'All' || (active === 'Client Work' ? p.client : p.tag === active))

  return (
    <main className="wrap inner-page">
      <h1>Projects<span className="period">.</span></h1>
      <div className="filters" role="group" aria-label="Filter projects">
        {filters.map(filter => (
          <button key={filter} aria-pressed={active === filter} onClick={() => setActive(filter)}>
            {filter}
          </button>
        ))}
        <span className="mono" role="status">{filtered.length} projects</span>
      </div>
      <div className="archive">
        {filtered.map(project => <ProjectDetails key={project.id} project={project} />)}
      </div>
    </main>
  )
}
