import { useState, useEffect } from 'react';
import { NavLink, NavLinkProps } from 'react-router-dom';
import { Mail, ArrowUpRight } from 'lucide-react';

interface NavItem {
  label: string;
  to: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Home', to: '/' },
  { label: 'Projects', to: '/projects' },
  { label: 'Contact', to: '/contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  const linkClass: NavLinkProps['className'] = ({ isActive }) =>
    `relative font-body text-sm tracking-wide transition-colors duration-200 py-1 group ${
      isActive ? 'text-ink' : 'text-muted hover:text-ink'
    }`;

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-cream/90 backdrop-blur-md border-b border-border shadow-sm'
          : 'bg-transparent'
      }`}
    >
      <nav className="max-w-6xl mx-auto px-6 md:px-10 flex items-center justify-between h-16">

        {/* ── Logo ── */}
        <NavLink to="/" className="group flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-ink flex items-center justify-center group-hover:bg-accent transition-colors duration-300">
            <span className="font-display text-sm font-bold text-cream leading-none">P</span>
          </div>
          <span className="hidden sm:block font-mono text-xs text-muted tracking-[0.22em] uppercase group-hover:text-ink transition-colors duration-200">
            Prarambha
          </span>
        </NavLink>

        {/* ── Desktop Nav ── */}
        <ul className="hidden md:flex items-center gap-1">
          {NAV_ITEMS.map(({ label, to }) => (
            <li key={to}>
              <NavLink to={to} end={to === '/'} className={linkClass}>
                {({ isActive }) => (
                  <>
                    <span className="px-3 py-1.5 rounded-full inline-block transition-colors duration-200 group-hover:bg-ink/5">
                      {label}
                    </span>
                    {/* Active underline dot */}
                    {isActive && (
                      <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-accent" />
                    )}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>

        {/* ── Hire Me ── */}
        <a
          href="mailto:prarambhakhadka@gmail.com"
          className="hidden md:inline-flex items-center gap-2 px-5 py-2 bg-ink text-cream font-mono text-xs tracking-widest uppercase rounded-full hover:bg-accent transition-all duration-200 hover:scale-[1.03] hover:shadow-md group"
        >
          <Mail className="w-3 h-3" />
          Hire me
          <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 -ml-1 transition-opacity" />
        </a>

        {/* ── Mobile Toggle ── */}
        <button
          onClick={() => setOpen(!open)}
          className="md:hidden w-9 h-9 flex flex-col items-center justify-center gap-[5px] rounded-xl border border-border bg-white/60 backdrop-blur-sm hover:bg-white transition-all duration-200"
          aria-label="Toggle menu"
        >
          <span className={`block w-4 h-px bg-ink transition-all duration-300 origin-center ${open ? 'rotate-45 translate-y-[6px]' : ''}`} />
          <span className={`block w-4 h-px bg-ink transition-all duration-300 ${open ? 'opacity-0 scale-x-0' : ''}`} />
          <span className={`block w-4 h-px bg-ink transition-all duration-300 origin-center ${open ? '-rotate-45 -translate-y-[6px]' : ''}`} />
        </button>
      </nav>

      {/* ── Mobile Menu ── */}
      <div
        className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out ${
          open ? 'max-h-screen opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="bg-cream/95 backdrop-blur-md border-b border-border px-6 pt-4 pb-8">

          {/* Nav links */}
          <div className="flex flex-col gap-1 mb-8">
            {NAV_ITEMS.map(({ label, to }, i) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                onClick={() => setOpen(false)}
                style={{ transitionDelay: open ? `${i * 40}ms` : '0ms' }}
                className={({ isActive }) =>
                  `flex items-center justify-between px-4 py-3.5 rounded-2xl font-display text-xl font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-ink text-cream'
                      : 'text-ink hover:bg-ink/5'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{label}</span>
                    {isActive
                      ? <span className="w-2 h-2 rounded-full bg-accent" />
                      : <ArrowUpRight className="w-4 h-4 opacity-30" />
                    }
                  </>
                )}
              </NavLink>
            ))}
          </div>

          {/* Divider */}
          <div className="h-px bg-border mb-6" />

          {/* Hire me */}
          <a
            href="mailto:prarambhakhadka@gmail.com"
            onClick={() => setOpen(false)}
            className="flex items-center justify-center gap-2 w-full py-4 bg-ink text-cream font-mono text-sm tracking-widest uppercase rounded-2xl hover:bg-accent transition-all duration-200"
          >
            <Mail className="w-4 h-4" />
            Hire me
          </a>

          {/* Footer note */}
          <p className="text-center font-mono text-[10px] text-muted tracking-widest uppercase mt-5">
            Based in Lalitpur, Nepal 🇳🇵
          </p>
        </div>
      </div>
    </header>
  );
}