import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { ArrowUpRight, Plus } from 'lucide-react'
import Cover from '../components/Cover'
import { PROJECTS, type Project } from '../projects'

const filters = ['All', 'Client Work', 'Full Stack', 'Frontend']

function Entry({ project }: { project: Project }) {
  const { hash } = useLocation()
  const id = 'project-' + project.id
  return (
    <details className="entry" id={id} open={hash === '#' + id}>
      <summary>
        <span className="entry-title">{project.title}</span>
        <span className="entry-tag">{project.tag}</span>
        <span className="entry-year">{project.year}</span>
        <Plus size={20} aria-hidden="true" />
      </summary>
      <div className="entry-body">
        {project.preview && <Cover project={project} />}
        <div>
          <p>{project.description}</p>
          <ul>{project.features.map(feature => <li key={feature}>{feature}</li>)}</ul>
          {project.tech.length > 0 && <p className="tech">{project.tech.join(', ')}</p>}
          {project.offline && <p className="offline">This site is offline right now.</p>}
          <div className="actions">
            {project.live && !project.offline && (
              <a href={project.live} target="_blank" rel="noreferrer" className="button primary">
                Visit site <ArrowUpRight size={18} />
              </a>
            )}
            {project.github && (
              <a href={project.github} target="_blank" rel="noreferrer" className="button">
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
    <main className="page archive" data-view="range">
      <div className="archive-head">
        <h1>Work</h1>
        <p className="lead">Online stores, restaurant and clinic sites, and software for running a business.</p>
        <div className="filters" role="group" aria-label="Filter projects">
          {filters.map(filter => (
            <button key={filter} aria-pressed={active === filter} onClick={() => setActive(filter)}>{filter}</button>
          ))}
        </div>
        <p className="count" role="status">{filtered.length} projects</p>
      </div>
      <div className="entries">
        {filtered.map(project => <Entry key={project.id} project={project} />)}
      </div>
    </main>
  )
}
