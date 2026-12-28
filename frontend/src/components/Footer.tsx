import { SOCIAL_LINKS } from './socials'

export function Socials() {
  return (
    <div className="socials">
      {SOCIAL_LINKS.map(({label, url, icon: Icon}) => (
        <a title={label} aria-label={label} href={url} key={label} target="_blank" rel="noreferrer">
          <Icon width={20} height={20} />
        </a>
      ))}
    </div>
  )
}

export default function Footer() {
  return (
    <footer className="credits">
      <span>© {new Date().getFullYear()} Prarambha Khadka</span>
      <span className="source">Khumbu valley modelled from SRTM data, courtesy of the U.S. Geological Survey</span>
      <Socials />
    </footer>
  )
}
