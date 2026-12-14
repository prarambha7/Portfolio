import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Mail } from 'lucide-react'

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Projects', to: '/projects' },
  { label: 'Contact', to: '/contact' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => setOpen(false), [pathname])

  // While the mobile menu is open: lock scroll, close on Escape or desktop width
  useEffect(() => {
    if (!open) return
    const desktop = window.matchMedia('(min-width: 768px)')
    const close = () => setOpen(false)
    const onResize = () => { if (desktop.matches) close() }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    document.body.style.overflow = 'hidden'
    desktop.addEventListener('change', onResize)
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      desktop.removeEventListener('change', onResize)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const bar = 'block h-0.5 w-5 rounded bg-fg'

  return (
    <>
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="fixed inset-x-0 top-4 z-50 px-4"
      >
        <nav className="glass mx-auto flex h-14 max-w-4xl items-center justify-between rounded-full !bg-night/60 px-2">
          <Link to="/" className="group flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-violet via-cyan to-coral font-display text-lg font-bold text-night transition-transform duration-500 group-hover:rotate-[360deg]">
              P
            </span>
            <span className="font-display font-semibold tracking-wide">Prarambha</span>
          </Link>

          <ul className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map(({ label, to }) => (
              <li key={to}>
                <NavLink to={to} end={to === '/'} className="group relative block px-4 py-2 text-sm">
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <motion.span
                          layoutId="nav-pill"
                          className="absolute inset-0 rounded-full border border-white/15 bg-white/10"
                          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        />
                      )}
                      <span className={`relative transition-colors ${isActive ? 'text-fg' : 'text-muted group-hover:text-fg'}`}>
                        {label}
                      </span>
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>

          <Link to="/contact" className="btn-primary !hidden !px-5 !py-2.5 md:!inline-flex">
            <Mail className="h-4 w-4" />
            Hire me
          </Link>

          <button
            onClick={() => setOpen(!open)}
            className="flex h-10 w-10 flex-col items-center justify-center gap-1.5 rounded-full border border-white/10 md:hidden"
            aria-label="Toggle menu"
            aria-expanded={open}
          >
            <motion.span className={bar} animate={open ? { rotate: 45, y: 8 } : { rotate: 0, y: 0 }} />
            <motion.span className={bar} animate={{ opacity: open ? 0 : 1 }} />
            <motion.span className={bar} animate={open ? { rotate: -45, y: -8 } : { rotate: 0, y: 0 }} />
          </button>
        </nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 flex flex-col justify-center gap-4 overflow-y-auto bg-night/95 px-8 backdrop-blur-xl md:hidden"
          >
            {NAV_ITEMS.map(({ label, to }, i) => (
              <motion.div
                key={to}
                initial={{ x: -40, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.08 * i }}
              >
                <NavLink
                  to={to}
                  end={to === '/'}
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between border-b border-white/10 py-4 font-display text-4xl font-bold"
                >
                  {({ isActive }) => (
                    <>
                      <span className={isActive ? 'text-gradient' : ''}>{label}</span>
                      <ArrowUpRight className="h-6 w-6 text-muted" />
                    </>
                  )}
                </NavLink>
              </motion.div>
            ))}
            <p className="eyebrow mt-6">Based in Lalitpur, Nepal 🇳🇵</p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
