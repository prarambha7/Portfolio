import { SOCIAL_LINKS } from './socials'

export default function Footer() {
  return (
    <footer className="border-t border-white/10 px-6 pb-8 pt-14 md:px-10">
      <div className="mx-auto max-w-6xl">
        <p aria-hidden className="text-gradient select-none text-center font-display text-[13vw] font-bold leading-none tracking-tighter opacity-80 lg:text-[9.5rem]">
          PRARAMBHA
        </p>
        <div className="mt-10 flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="text-xs text-muted">
            © {new Date().getFullYear()} Prarambha Khadka — Built with MERN
          </p>
          <div className="flex gap-3">
            {SOCIAL_LINKS.map(({ label, url, icon: Icon }) => (
              <a
                key={label}
                href={url}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="glass flex h-10 w-10 items-center justify-center rounded-full text-soft transition-all hover:-translate-y-1 hover:border-cyan/50 hover:text-cyan"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
          <p className="flex items-center gap-2 font-mono text-xs text-muted">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
            Available for hire
          </p>
        </div>
      </div>
    </footer>
  )
}
