import { ArrowUpRight } from 'lucide-react'
import type { Project } from '../projects'

export default function ProjectPreview({ project }: { project: Project }) {
  if (!project.preview) return null
  const { image, category, phone } = project.preview
  return (
    <a className="preview" href={project.live} target="_blank" rel="noreferrer" aria-label={'Visit ' + project.title}>
      <div className={'cover ' + image}>
        <img loading="lazy" src={'/work/' + image + '.webp'} alt="" />
        {phone && <img className="phone" loading="lazy" src={'/work/' + phone + '.webp'} alt="" />}
      </div>
      <div className="preview-info">
        <div>
          <h3>{project.title}</h3>
          <p>{category}</p>
        </div>
        <ArrowUpRight aria-hidden="true" />
      </div>
    </a>
  )
}
