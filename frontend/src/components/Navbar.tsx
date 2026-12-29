import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Moon, Sun, Sunset } from 'lucide-react'
import type { Theme } from '../theme'
import { MusicButton } from './Music'

const themes = [
  { value: 'day', label: 'Day', Icon: Sun },
  { value: 'sunset', label: 'Sunset', Icon: Sunset },
  { value: 'night', label: 'Night', Icon: Moon },
] as const

const links = [
  { label: 'Home', to: '/' },
  { label: 'Work', to: '/#work' },
  { label: 'About', to: '/#about' },
  { label: 'Contact', to: '/contact/' },
]

interface Props {
  theme: Theme
  chooseTheme: (theme: Theme) => void
}

export default function Navbar({ theme, chooseTheme }: Props) {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [section, setSection] = useState('')
  const route = pathname.replace(/\/*$/, '/')
  const current = route === '/projects/' ? '/#work' : route === '/' ? '/' + section : route
  const close = () => setOpen(false)

  useEffect(() => {
    // Cache section boundaries. Scrolling should only need the scroll offset.
    const sections = pathname === '/' ? ['about', 'work'] : []
    let boundaries: { id: string; top: number }[] = []
    function update() {
      const y = window.scrollY
      setScrolled(y > 40)
      const active = boundaries.find((section) => y >= section.top)
      setSection(active ? '#' + active.id : '')
    }
    function measure() {
      boundaries = sections.map((id) => ({
        id,
        top: (document.getElementById(id)?.offsetTop ?? Infinity) - window.innerHeight * 0.4,
      }))
      update()
    }
    const size = new ResizeObserver(measure)
    size.observe(document.body)
    measure()
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', update, { passive: true })
    return () => {
      size.disconnect()
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', update)
    }
  }, [pathname])

  useEffect(() => {
    if (!open) return
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', handleKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', handleKey)
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <header className={'masthead' + (open ? ' is-open' : '') + (scrolled ? ' is-scrolled' : '')}>
      <div className="brand">
        <Link to="/" className="logo" onClick={close} aria-label="Prarambha Khadka home">
          <svg viewBox="0 0 67 40" width="54" height="34" aria-hidden="true">
            <path
              fill="currentColor"
              d="M7 3h19q11 0 8.5 12.4T20 27.5h-7.4L10.5 37H0l4-18h17q2.8 0 3.5-3.7.8-3.4-2.3-3.4H5zM37 3h10l-3.1 13.5L56 3h12L52 20l8.1 17H48.5l-6.6-14.6L38.7 37H29z"
            />
            <circle className="spark" cx="64" cy="33.6" r="3.4" />
          </svg>
        </Link>
        <MusicButton />
      </div>
      <div className="header-actions">
        <Link className="status available" to="/contact/" onClick={close}>
          Available for work
        </Link>
        <div role="group" className="theme-picker" aria-label="Color theme">
          {themes.map(({ value, label, Icon }) => (
            <button
              key={value}
              type="button"
              title={label}
              aria-label={label + ' theme'}
              aria-pressed={theme === value}
              onClick={() => chooseTheme(value)}
            >
              <Icon size={17} strokeWidth={1.9} aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>
      <button className="menu" onClick={() => setOpen(!open)} aria-controls="navigation" aria-expanded={open}>
        {open ? 'Close' : 'Menu'}
      </button>
      <nav id="navigation" aria-label="Main">
        {links.map(({ label, to }) => (
          <Link key={to} to={to} onClick={close} aria-current={current === to ? 'page' : undefined}>
            {label}
          </Link>
        ))}
      </nav>
    </header>
  )
}
