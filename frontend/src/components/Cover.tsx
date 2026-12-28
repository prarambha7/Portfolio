import type { Project } from '../projects'

export default function Cover({ project }: { project: Project }) {
  if (!project.preview) return null
  const { image, phone } = project.preview
  return (
    <span className={'cover ' + image}>
      <img loading="lazy" src={'/work/' + image + '.webp'} alt="" />
      {phone && <img className="phone" loading="lazy" src={'/work/' + phone + '.webp'} alt="" />}
    </span>
  )
}
