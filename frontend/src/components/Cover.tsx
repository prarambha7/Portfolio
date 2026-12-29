import type { Project } from '../projects'

export default function Cover({ project }: { project: Project }) {
  if (!project.preview) return null
  const { image, phone, alt } = project.preview
  return (
    <span className={'cover ' + image}>
      <img
        loading="lazy"
        src={'/work/' + image + '.webp'}
        alt={alt}
        width={phone ? 1600 : 1160}
        height={phone ? 844 : 741}
      />
      {phone && (
        <img
          className="phone"
          loading="lazy"
          src={'/work/' + phone + '.webp'}
          alt={project.title + ' on mobile'}
          width={600}
          height={1298}
        />
      )}
    </span>
  )
}
