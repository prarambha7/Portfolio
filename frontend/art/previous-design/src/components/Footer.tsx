import { ArrowUp, ArrowUpRight } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { SOCIAL_LINKS } from './socials'

export function Socials() {
  return (
    <div className="socials">
      {SOCIAL_LINKS.map(({label, url, icon: Icon}) => (
        <a title={label} aria-label={label} href={url} key={label} target="_blank" rel="noreferrer">
          <Icon width={21} height={21} />
        </a>
      ))}
    </div>
  )
}

export default function Footer() {
  const { pathname } = useLocation()
  return (
    <footer className="wrap">
      {pathname !== '/contact' && (
        <Link className="contact-link" to="/contact">
          Let’s talk <ArrowUpRight aria-hidden="true" />
        </Link>
      )}
      <div className="credits">
        <span>© {new Date().getFullYear()} Prarambha Khadka</span>
        <Socials />
        <button onClick={() => window.scrollTo(0, 0)}>Back to top <ArrowUp size={15} /></button>
      </div>
    </footer>
  )
}
