import { Link } from 'react-router-dom';
import { useReveal } from '../hooks/useReveal';
import {
  GitBranch,
  MapPin,
  Clock,
  Rocket,
  Sparkles,
  ArrowRight,
  ExternalLink,
  Download,
} from 'lucide-react';

const SKILLS = [
  'JavaScript', 'TypeScript', 'React', 'Node.js',
  'MongoDB', 'Express', 'Git', 'REST APIs',
];

// SVG icons for tech stack
const ReactIcon = () => (
  <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-10 h-10">
    <circle cx="20" cy="20" r="3.5" fill="#61DAFB" />
    <ellipse cx="20" cy="20" rx="18" ry="7" stroke="#61DAFB" strokeWidth="1.8" fill="none" />
    <ellipse cx="20" cy="20" rx="18" ry="7" stroke="#61DAFB" strokeWidth="1.8" fill="none" transform="rotate(60 20 20)" />
    <ellipse cx="20" cy="20" rx="18" ry="7" stroke="#61DAFB" strokeWidth="1.8" fill="none" transform="rotate(120 20 20)" />
  </svg>
);

const MongoDBIcon = () => (
  <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-10 h-10">
    <path d="M20 3C20 3 12 13.5 12 22C12 26.4 15.6 30 20 30C24.4 30 28 26.4 28 22C28 13.5 20 3 20 3Z" fill="#10AA50" />
    <path d="M20 3C20 3 12 13.5 12 22C12 26.4 15.6 30 20 30V3Z" fill="#12924F" />
    <rect x="18.5" y="28" width="3" height="9" rx="1.5" fill="#B8C4BE" />
  </svg>
);

const NodeIcon = () => (
  <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-10 h-10">
    <path d="M20 3L34 11.5V28.5L20 37L6 28.5V11.5L20 3Z" fill="#3C873A" />
    <path d="M20 3L34 11.5V28.5L20 37V3Z" fill="#3C6D22" />
    <text x="20" y="24" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold" fontFamily="monospace">JS</text>
  </svg>
);

const TypeScriptIcon = () => (
  <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-10 h-10">
    <rect x="2" y="2" width="36" height="36" rx="4" fill="#3178C6" />
    <text x="20" y="25" textAnchor="middle" fill="white" fontSize="13" fontWeight="bold" fontFamily="monospace">TS</text>
  </svg>
);

const STACK = [
  {
    label: 'Frontend',
    icon: ReactIcon,
    badge: 'React',
    badgeColor: '#61DAFB',
    badgeBg: 'rgba(97,218,251,0.12)',
    items: 'React · TypeScript · Tailwind CSS',
    desc: 'Building interactive UIs with modern React patterns, hooks, and component architecture.',
  },
  {
    label: 'Backend',
    icon: NodeIcon,
    badge: 'Node.js',
    badgeColor: '#3C873A',
    badgeBg: 'rgba(60,135,58,0.12)',
    items: 'Node.js · Express · REST APIs',
    desc: 'Crafting fast, scalable server-side apps and RESTful APIs.',
  },
  {
    label: 'Database',
    icon: MongoDBIcon,
    badge: 'MongoDB',
    badgeColor: '#10AA50',
    badgeBg: 'rgba(16,170,80,0.12)',
    items: 'MongoDB · Mongoose · Atlas',
    desc: 'Designing flexible NoSQL schemas and managing data with Mongoose ODM.',
  },
  {
    label: 'Language',
    icon: TypeScriptIcon,
    badge: 'TypeScript',
    badgeColor: '#3178C6',
    badgeBg: 'rgba(49,120,198,0.12)',
    items: 'TypeScript · JavaScript (ES2022+)',
    desc: 'Writing strongly-typed, maintainable code across the full stack.',
  },
  {
    label: 'Tools',
    icon: () => <GitBranch className="w-10 h-10 text-rose-400" />,
    badge: 'Git',
    badgeColor: '#F05032',
    badgeBg: 'rgba(240,80,50,0.1)',
    items: 'Git · VS Code · Postman',
    desc: 'Version control, debugging, and API testing in a modern dev workflow.',
  },
];

const STATS = [
  { value: '3+', label: 'Live client sites' },
  { value: '5+', label: 'Projects shipped' },
  { value: '1+', label: 'Years building' },
];

export default function Home() {
  const photoRef  = useReveal();
  const aboutRef  = useReveal();
  const stackRef  = useReveal();

  return (
    <main className="bg-cream min-h-screen overflow-hidden font-body">

      {/* ── Hero ── */}
      <section className="relative max-w-6xl mx-auto px-6 md:px-10 pt-36 pb-28">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage: 'linear-gradient(var(--tw-prose-body,#111) 1px, transparent 1px), linear-gradient(90deg, var(--tw-prose-body,#111) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        <div
          className="pointer-events-none absolute -top-20 right-0 w-[520px] h-[520px] rounded-full opacity-[0.07]"
          style={{ background: 'radial-gradient(circle, #f97316 0%, transparent 70%)' }}
        />

        <div className="relative max-w-4xl">
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full border border-border bg-white/60 backdrop-blur-sm mb-8">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span className="font-mono text-xs text-muted tracking-widest uppercase">
              Available for work · Lalitpur, Nepal
            </span>
          </div>

          <h1
            className="font-display font-bold leading-[1.04] tracking-tighter mb-6"
            style={{ fontSize: 'clamp(3rem, 8vw, 5.5rem)' }}
          >
            I build{' '}
            <span
              className="italic font-medium"
              style={{
                background: 'linear-gradient(135deg, #f97316 0%, #fb923c 40%, #fbbf24 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              digital experiences
            </span>
            <br />
            that matter.
          </h1>

          <p className="text-xl text-ink-light max-w-2xl mb-12 leading-relaxed">
            Hi, I'm <span className="font-semibold text-ink">Prarambha</span> — a self-taught MERN stack developer
            passionate about crafting clean, performant web applications from Lalitpur.
          </p>

          <div className="flex flex-wrap gap-4">
            <Link
              to="/projects"
              className="group inline-flex items-center gap-3 px-8 py-4 bg-ink text-cream font-medium text-base rounded-full hover:bg-accent transition-all duration-300 hover:scale-[1.02] hover:shadow-lg"
            >
              Explore my work
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-3 px-8 py-4 border-2 border-ink/20 bg-white/50 backdrop-blur-sm text-ink font-medium text-base rounded-full hover:border-ink hover:bg-white transition-all duration-300"
            >
              Let's connect
              <ExternalLink className="w-4 h-4 opacity-60" />
            </Link>
          </div>
        </div>

        {/* Floating stack logos */}
        <div className="hidden lg:flex absolute right-12 top-40 flex-col gap-5 opacity-30">
          {[ReactIcon, MongoDBIcon, NodeIcon, TypeScriptIcon].map((Icon, i) => (
            <div
              key={i}
              className="w-12 h-12 rounded-2xl border border-border bg-white/70 backdrop-blur flex items-center justify-center"
              style={{ transform: `translateX(${i % 2 === 0 ? '0' : '28px'})` }}
            >
              <Icon />
            </div>
          ))}
        </div>

        <div className="mt-20 flex items-center gap-6">
          <span className="font-mono text-xs text-border tracking-widest">01 · HERO</span>
          <div className="flex-1 h-px bg-border" />
        </div>
      </section>

      {/* ── Photo / Identity Section ── */}
      <section className="max-w-6xl mx-auto px-6 md:px-10 pb-28">
        <div ref={photoRef} className="reveal">
          <div className="grid md:grid-cols-2 gap-8 lg:gap-12 items-center">

            {/* Photo side */}
            <div className="relative flex justify-center md:justify-start">

              {/* Decorative background ring */}
              <div
                className="absolute inset-0 rounded-3xl opacity-30"
                style={{
                  background: 'radial-gradient(circle at 60% 40%, rgba(249,115,22,0.15) 0%, transparent 70%)',
                }}
              />

              {/* Main photo container */}
              <div className="relative w-72 h-80 md:w-80 md:h-96">

                {/* Offset decorative border */}
                <div className="absolute inset-0 rounded-3xl border-2 border-accent/30 translate-x-3 translate-y-3" />

                {/* Photo frame */}
                <div className="relative w-full h-full rounded-3xl overflow-hidden border border-border bg-white/80 shadow-lg">
                  <img
                    src="/prarambha.jpg"
                    alt="Prarambha Khadka — Full Stack Developer"
                    className="w-full h-full object-cover object-top"
                    onError={(e) => {
                      // Fallback placeholder while no image is set
                      const el = e.currentTarget;
                      el.style.display = 'none';
                      const parent = el.parentElement;
                      if (parent && !parent.querySelector('.photo-placeholder')) {
                        const placeholder = document.createElement('div');
                        placeholder.className = 'photo-placeholder w-full h-full flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-orange-50 to-amber-50';
                        placeholder.innerHTML = `
                          <div style="width:72px;height:72px;border-radius:50%;background:linear-gradient(135deg,#f97316,#fbbf24);display:flex;align-items:center;justify-content:center;">
                            <span style="font-size:28px;font-weight:700;color:white;font-family:serif;">P</span>
                          </div>
                          <p style="font-family:monospace;font-size:11px;color:#9ca3af;letter-spacing:0.1em;text-transform:uppercase;">Add your photo</p>
                          <p style="font-family:monospace;font-size:10px;color:#d1d5db;letter-spacing:0.05em;">src="/images/profile.jpg"</p>
                        `;
                        parent.appendChild(placeholder);
                      }
                    }}
                  />
                </div>

                {/* Floating name badge */}
                <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap px-5 py-2.5 bg-ink text-cream rounded-full shadow-lg flex items-center gap-2.5">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                  </span>
                  <span className="font-mono text-xs tracking-widest uppercase">Prarambha · Dev</span>
                </div>
              </div>
            </div>

            {/* Text side */}
            <div className="pt-6 md:pt-0">
              <span className="font-mono text-xs tracking-[3px] uppercase text-accent mb-4 block">
                The person behind the code
              </span>

              <h2 className="font-display text-3xl md:text-4xl font-bold text-ink mb-5 leading-tight">
                Self-taught, shipped real work,<br />
                <span className="text-ink-light font-medium italic">still learning every day.</span>
              </h2>

              <p className="font-body text-ink-light leading-relaxed mb-8 text-base">
                Based in Lalitpur, Nepal — I went from zero to building and deploying real client websites.
                I care deeply about clean code, good design, and making things that actually work for people.
              </p>

              {/* Stats row */}
              <div className="grid grid-cols-3 gap-4 mb-8">
                {STATS.map(({ value, label }) => (
                  <div key={label} className="border border-border rounded-2xl p-4 bg-white/60 text-center">
                    <p
                      className="font-display font-bold text-ink mb-1"
                      style={{
                        fontSize: '1.6rem',
                        background: 'linear-gradient(135deg, #f97316, #fbbf24)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        backgroundClip: 'text',
                      }}
                    >
                      {value}
                    </p>
                    <p className="font-mono text-[10px] text-muted uppercase tracking-widest leading-tight">{label}</p>
                  </div>
                ))}
              </div>

              {/* CV download */}
              <a
                href="/Prarambha_CV.pdf"
                download
                className="group inline-flex items-center gap-2.5 px-6 py-3 rounded-full border border-border bg-white/60 font-mono text-xs tracking-widest uppercase text-muted hover:border-ink hover:text-ink hover:bg-white hover:-translate-y-0.5 hover:shadow-sm transition-all duration-200"
              >
                <Download className="w-3.5 h-3.5" />
                Download CV
              </a>
            </div>
          </div>
        </div>

        <div className="mt-20 flex items-center gap-6">
          <span className="font-mono text-xs text-border tracking-widest">02 · PROFILE</span>
          <div className="flex-1 h-px bg-border" />
        </div>
      </section>

      {/* ── About ── */}
      <section className="max-w-6xl mx-auto px-6 md:px-10 pb-28">
        <div ref={aboutRef} className="reveal grid md:grid-cols-12 gap-12 items-start">

          <div className="md:col-span-7">
            <span className="font-mono text-xs tracking-[3px] uppercase text-accent mb-4 block">About</span>
            <h2 className="font-display text-4xl md:text-5xl font-bold text-ink mb-8 leading-tight">
              Turning ideas into<br />real things.
            </h2>

            <div className="space-y-5 text-lg text-ink-light leading-relaxed">
              <p>
                I started coding out of pure curiosity and quickly fell in love with turning ideas
                into functional, beautiful web experiences. Today, I'm deep in the MERN ecosystem and
                continuously leveling up my craft.
              </p>
              <p>
                I believe in writing clean, maintainable code and designing interfaces that feel fast,
                intuitive, and delightful to use. When I'm not coding, you'll find me exploring new
                technologies or enjoying a good cup of Nepali tea ☕
              </p>
            </div>

            <div className="mt-10 flex flex-wrap gap-2.5">
              {SKILLS.map((skill, i) => (
                <div
                  key={i}
                  className="px-4 py-2 rounded-full font-mono text-sm text-ink-light border border-border bg-white/50 hover:border-accent hover:text-accent hover:-translate-y-0.5 transition-all duration-200 cursor-default"
                >
                  {skill}
                </div>
              ))}
            </div>
          </div>

          {/* Status card */}
          <div className="md:col-span-5">
            <div className="rounded-3xl border border-border bg-white/80 backdrop-blur-sm overflow-hidden shadow-sm">
              <div className="px-8 py-6 border-b border-border bg-white/40">
                <p className="font-mono text-xs tracking-[2px] uppercase text-muted flex items-center gap-2">
                  <Rocket className="w-3.5 h-3.5" />
                  Current snapshot
                </p>
              </div>
              <div className="px-8 py-7 space-y-7">
                <div className="flex gap-4 items-start">
                  <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <MapPin className="w-4 h-4 text-slate-500" />
                  </div>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-widest text-muted mb-1">Location</p>
                    <p className="font-semibold text-ink text-[15px]">Lalitpur, Nepal 🇳🇵</p>
                  </div>
                </div>
                <div className="flex gap-4 items-start">
                  <div className="w-8 h-8 rounded-xl bg-emerald-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Clock className="w-4 h-4 text-emerald-500" />
                  </div>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-widest text-muted mb-1">Availability</p>
                    <p className="font-semibold text-ink text-[15px]">Open to exciting opportunities</p>
                  </div>
                </div>
                <div className="flex gap-4 items-start">
                  <div className="w-8 h-8 rounded-xl bg-orange-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Rocket className="w-4 h-4 text-orange-400" />
                  </div>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-widest text-muted mb-1">Currently building</p>
                    <p className="font-semibold text-ink text-[15px]">This portfolio + new side projects</p>
                  </div>
                </div>
                <div className="flex gap-4 items-start">
                  <div className="w-8 h-8 rounded-xl bg-purple-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Sparkles className="w-4 h-4 text-purple-400" />
                  </div>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-widest text-muted mb-1">Learning</p>
                    <p className="font-semibold text-ink text-[15px]">Advanced TypeScript · System Design · Next.js 15</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-20 flex items-center gap-6">
          <span className="font-mono text-xs text-border tracking-widest">03 · ABOUT</span>
          <div className="flex-1 h-px bg-border" />
        </div>
      </section>

      {/* ── Stack ── */}
      <section className="max-w-6xl mx-auto px-6 md:px-10 pb-36">
        <div ref={stackRef} className="reveal">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-4">
            <div>
              <span className="font-mono text-xs tracking-[3px] uppercase text-accent mb-3 block">Stack</span>
              <h2 className="font-display text-4xl md:text-5xl font-bold text-ink leading-tight">
                My current stack
              </h2>
            </div>
            <p className="text-muted font-body max-w-xs hidden md:block text-sm leading-relaxed">
              Tools and technologies I love working with right now.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {STACK.map(({ label, icon: Icon, badge, badgeColor, badgeBg, items, desc }) => (
              <div
                key={label}
                className="group relative bg-white/70 backdrop-blur-sm border border-border rounded-3xl p-7 hover:border-accent/40 hover:bg-white hover:shadow-md transition-all duration-300 flex flex-col gap-5 overflow-hidden"
              >
                <div
                  className="pointer-events-none absolute -top-6 -right-6 w-24 h-24 rounded-full opacity-0 group-hover:opacity-30 transition-opacity duration-500"
                  style={{ background: badgeColor, filter: 'blur(20px)' }}
                />
                <div className="flex items-center justify-between">
                  <div className="w-14 h-14 rounded-2xl border border-border bg-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform duration-300">
                    <Icon />
                  </div>
                  <span
                    className="px-3 py-1 rounded-full font-mono text-[11px] font-semibold tracking-wider"
                    style={{ background: badgeBg, color: badgeColor }}
                  >
                    {badge}
                  </span>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-muted mb-1">{label}</p>
                  <p className="font-semibold text-ink text-[15px] mb-2">{items}</p>
                  <p className="text-sm text-ink-light leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

    </main>
  );
}