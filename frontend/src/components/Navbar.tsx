import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

const links = [
  { label: 'Work', to: '/projects' },
  { label: 'About', to: '/#about' },
  { label: 'Contact', to: '/contact' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { pathname, hash } = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const close = () => setOpen(false)

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 40)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  useEffect(() => {
    if (!open) return
    const handleKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', handleKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', handleKey)
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <header className={'masthead' + (open ? ' is-open' : '') + (scrolled ? ' is-scrolled' : '')}>
      <Link to="/" className="logo" onClick={close} aria-label="Prarambha Khadka home">
        <svg viewBox="0 0 68 40" width="54" height="32" aria-hidden="true">
          <path fill="currentColor" fillRule="evenodd" d="M1 37V3h16c8 0 13 4 13 12s-5 12-13 12h-6v10H1Zm10-18h5c3 0 4.5-1.5 4.5-4S19 11 16 11h-5z" />
          <path fill="currentColor" d="M31 3h10v13L51 3h12L49 19l13 18H50L41 23v14H31Z" />
          <circle className="spark" cx="64" cy="33.5" r="3.5" />
        </svg>
      </Link>
      <button className="menu" onClick={() => setOpen(!open)} aria-controls="navigation" aria-expanded={open}>
        {open ? 'Close' : 'Menu'}
      </button>
      <nav id="navigation" aria-label="Main">
        {links.map(({ label, to }) => (
          <Link key={to} to={to} onClick={close}
            aria-current={pathname + (hash === '#about' ? hash : '') === to ? 'page' : undefined}>
            {label}
          </Link>
        ))}
      </nav>
    </header>
  )
}
