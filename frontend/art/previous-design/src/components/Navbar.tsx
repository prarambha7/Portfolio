import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowUpRight, Menu, X } from 'lucide-react'

const links = [
  { label: 'Home', to: '/' },
  { label: 'Projects', to: '/projects' },
  { label: 'About', to: '/#about' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { pathname, hash } = useLocation()
  const close = () => setOpen(false)

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => { if (event.key === 'Escape') close() }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  return (
    <header className="masthead">
      <div className="wrap bar">
        <Link to="/" className="logo" onClick={close} aria-label="Prarambha Khadka home">
          <img src="/pk.svg" width="62" height="36" alt="" />
        </Link>
        <nav id="navigation" className={open ? 'nav is-open' : 'nav'} aria-label="Main">
          {links.map(({ label, to }) => (
            <Link key={to} to={to} onClick={close}
              aria-current={pathname + (hash === '#about' ? hash : '') === to ? 'page' : undefined}>
              {label}
            </Link>
          ))}
        </nav>
        <Link className="talk" to="/contact" onClick={close}>
          Let’s talk <ArrowUpRight size={17} strokeWidth={2.2} />
        </Link>
        <button className="menu" onClick={() => setOpen(!open)} aria-controls="navigation"
          aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  )
}
