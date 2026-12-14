import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, animate, motion, useInView, useReducedMotion } from 'framer-motion'
import {
  ArrowRight, Clock, Code2, Database, Download, GitBranch, Layers, MapPin, Rocket, Server, Sparkles,
} from 'lucide-react'
import Magnetic from '../components/Magnetic'
import Marquee from '../components/Marquee'
import Reveal from '../components/Reveal'
import SpotlightCard from '../components/SpotlightCard'

const SKILLS = [
  'JavaScript', 'TypeScript', 'React', 'Node.js',
  'MongoDB', 'Express', 'Git', 'REST APIs',
]

const ROLES = ['MERN stack developer', 'React + TypeScript builder', 'Node.js API crafter']

const STACK = [
  { label: 'Frontend', icon: Layers, color: '#61DAFB', items: 'React · TypeScript · Tailwind CSS', desc: 'Building interactive UIs with modern React patterns, hooks, and component architecture.' },
  { label: 'Backend', icon: Server, color: '#4ade80', items: 'Node.js · Express · REST APIs', desc: 'Crafting fast, scalable server-side apps and RESTful APIs.' },
  { label: 'Database', icon: Database, color: '#34d399', items: 'MongoDB · Mongoose · Atlas', desc: 'Designing flexible NoSQL schemas and managing data with Mongoose ODM.' },
  { label: 'Language', icon: Code2, color: '#60a5fa', items: 'TypeScript · JavaScript (ES2022+)', desc: 'Writing strongly-typed, maintainable code across the full stack.' },
  { label: 'Tools', icon: GitBranch, color: '#fb7185', items: 'Git · VS Code · Postman', desc: 'Version control, debugging, and API testing in a modern dev workflow.' },
]

const STATS = [
  { value: 3, label: 'Live client sites' },
  { value: 5, label: 'Projects shipped' },
  { value: 1, label: 'Years building' },
]

const SNAPSHOT = [
  { label: 'Location', value: 'Lalitpur, Nepal 🇳🇵', icon: MapPin, color: 'text-cyan' },
  { label: 'Availability', value: 'Open to exciting opportunities', icon: Clock, color: 'text-emerald-400' },
  { label: 'Currently building', value: 'This portfolio + new side projects', icon: Rocket, color: 'text-coral' },
  { label: 'Learning', value: 'Advanced TypeScript · System Design · Next.js 15', icon: Sparkles, color: 'text-violet' },
]

const HEADLINE = [
  { text: 'I' }, { text: 'build' },
  { text: 'digital', gradient: true }, { text: 'experiences', gradient: true },
  { text: 'that' }, { text: 'matter.' },
]

const CODE: [string, string][] = [
  ['name', "'Prarambha Khadka'"],
  ['role', "'Full Stack Developer'"],
  ['based', "'Lalitpur, Nepal'"],
  ['stack', "['Mongo', 'Express', 'React', 'Node']"],
  ['hireable', 'true'],
]

function RotatingRole() {
  const [index, setIndex] = useState(0)
  const reduce = useReducedMotion()

  useEffect(() => {
    if (reduce) return
    const id = setInterval(() => setIndex(i => (i + 1) % ROLES.length), 2600)
    return () => clearInterval(id)
  }, [reduce])

  return (
    <span className="relative inline-flex h-5 overflow-hidden align-bottom">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={ROLES[index]}
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -20, opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="whitespace-nowrap text-cyan"
        >
          {ROLES[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

function CountUp({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })
  const reduce = useReducedMotion()
  const [value, setValue] = useState(0)

  useEffect(() => {
    if (!inView) return
    const controls = animate(0, to, {
      duration: reduce ? 0 : 1.4,
      ease: 'easeOut',
      onUpdate: v => setValue(Math.round(v)),
    })
    return () => controls.stop()
  }, [inView, reduce, to])

  return <span ref={ref}>{value}+</span>
}

export default function Home() {
  return (
    <main className="overflow-hidden">

      {/* ── Hero ── */}
      <section className="mx-auto grid min-h-[100svh] max-w-6xl items-center gap-14 px-6 pb-16 pt-32 md:px-10 lg:grid-cols-[1.35fr_1fr]">
        <div>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass mb-8 inline-flex items-center gap-2.5 rounded-full px-4 py-2"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            <span className="font-mono text-[11px] uppercase tracking-widest text-soft">
              Available for work · Lalitpur, Nepal
            </span>
          </motion.div>

          <h1 className="mb-7 font-display text-[clamp(2.5rem,8vw,5.5rem)] font-bold leading-[1.02] tracking-tighter">
            {HEADLINE.map(({ text, gradient }, i) => (
              <span key={text}>
                <motion.span
                  className={`inline-block pb-1 ${gradient ? 'text-gradient' : ''}`}
                  initial={{ opacity: 0, y: 48, filter: 'blur(12px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{ delay: 0.15 + i * 0.1, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                >
                  {text}
                </motion.span>{' '}
              </span>
            ))}
          </h1>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>
            <p className="mb-3 font-mono text-sm text-muted">
              &gt; <RotatingRole />
            </p>
            <p className="mb-10 max-w-xl text-lg leading-relaxed text-soft">
              Hi, I'm <span className="font-semibold text-fg">Prarambha</span> — a self-taught MERN stack developer
              passionate about crafting clean, performant web applications from Lalitpur.
            </p>
            <div className="flex flex-wrap gap-4">
              <Magnetic>
                <Link to="/projects" className="btn-primary">
                  Explore my work <ArrowRight className="h-4 w-4" />
                </Link>
              </Magnetic>
              <Magnetic>
                <Link to="/contact" className="btn-ghost">Let's connect</Link>
              </Magnetic>
            </div>
          </motion.div>
        </div>

        {/* Floating code window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="hidden lg:block"
        >
          <div className="animate-float">
            <SpotlightCard tilt={12} className="!bg-surface/70 shadow-[0_30px_100px_-30px_rgba(139,92,246,0.6)]">
              <div className="flex items-center gap-2 border-b border-white/10 px-5 py-4">
                <span className="h-3 w-3 rounded-full bg-coral" />
                <span className="h-3 w-3 rounded-full bg-amber-300" />
                <span className="h-3 w-3 rounded-full bg-emerald-400" />
                <span className="ml-3 font-mono text-xs text-muted">developer.ts</span>
              </div>
              <pre className="whitespace-pre-wrap p-6 font-mono text-[13px] leading-8">
                <code>
                  <span className="text-violet">const</span> developer = {'{'}
                  {CODE.map(([key, value], i) => (
                    <motion.span
                      key={key}
                      className="block pl-5"
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 1 + i * 0.18 }}
                    >
                      <span className="text-cyan">{key}</span>: <span className="text-coral">{value}</span>,
                    </motion.span>
                  ))}
                  {'}'}
                </code>
              </pre>
            </SpotlightCard>
          </div>
        </motion.div>
      </section>

      <Marquee items={SKILLS} />

      {/* ── Profile ── */}
      <section className="mx-auto grid max-w-6xl items-center gap-16 px-6 py-28 md:grid-cols-2 md:px-10">
        <Reveal className="flex justify-center">
          <div className="relative w-full max-w-xs">
            <div className="absolute -inset-8 rounded-full bg-violet/20 blur-3xl" />
            <SpotlightCard tilt={14} className="overflow-hidden p-[3px]">
              {/* Rotating gradient border */}
              <div className="absolute -inset-1/2 animate-spin-slow bg-[conic-gradient(from_0deg,#8b5cf6,#22d3ee,#fb7185,#8b5cf6)]" />
              <img
                src="/prarambha.jpg"
                alt="Prarambha Khadka — Full Stack Developer"
                className="relative aspect-[4/5] w-full rounded-[21px] bg-surface object-cover object-top"
              />
            </SpotlightCard>
            <div className="glass absolute -bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-2.5 whitespace-nowrap rounded-full !bg-night/80 px-5 py-2.5">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              <span className="font-mono text-xs uppercase tracking-widest">Prarambha · Dev</span>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.15}>
          <p className="eyebrow mb-4">The person behind the code</p>
          <h2 className="mb-5 font-display text-3xl font-bold leading-tight md:text-4xl">
            Self-taught, shipped real work, <span className="text-gradient">still learning every day.</span>
          </h2>
          <p className="mb-8 leading-relaxed text-soft">
            Based in Lalitpur, Nepal — I went from zero to building and deploying real client websites.
            I care deeply about clean code, good design, and making things that actually work for people.
          </p>
          <div className="mb-8 grid grid-cols-3 gap-3">
            {STATS.map(({ value, label }) => (
              <SpotlightCard key={label} className="!rounded-2xl p-4 text-center">
                <p className="text-gradient font-display text-3xl font-bold">
                  <CountUp to={value} />
                </p>
                <p className="mt-1 font-mono text-[10px] uppercase leading-tight tracking-widest text-muted">{label}</p>
              </SpotlightCard>
            ))}
          </div>
          <Magnetic>
            <a href="/prarambha.pdf" download className="btn-ghost">
              <Download className="h-4 w-4" /> Download CV
            </a>
          </Magnetic>
        </Reveal>
      </section>

      {/* ── About (bento) ── */}
      <section className="mx-auto max-w-6xl px-6 pb-28 md:px-10">
        <Reveal>
          <p className="eyebrow mb-4">About</p>
          <h2 className="mb-12 font-display text-4xl font-bold md:text-6xl">
            Turning ideas into <span className="text-gradient">real things.</span>
          </h2>
        </Reveal>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Reveal className="sm:col-span-2 lg:row-span-2">
            <SpotlightCard className="h-full p-8">
              <div className="space-y-5 text-lg leading-relaxed text-soft">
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
              <div className="mt-8 flex flex-wrap gap-2">
                {SKILLS.map(skill => (
                  <span key={skill} className="rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 font-mono text-xs text-soft transition-colors hover:border-cyan/60 hover:text-cyan">
                    {skill}
                  </span>
                ))}
              </div>
            </SpotlightCard>
          </Reveal>

          {SNAPSHOT.map(({ label, value, icon: Icon, color }, i) => (
            <Reveal key={label} delay={i * 0.1}>
              <SpotlightCard tilt={10} className="h-full p-6">
                <Icon className={`mb-8 h-7 w-7 ${color}`} />
                <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-muted">{label}</p>
                <p className="font-display text-lg font-semibold leading-snug">{value}</p>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── Stack ── */}
      <section className="mx-auto max-w-6xl px-6 pb-28 md:px-10">
        <Reveal>
          <p className="eyebrow mb-4">Stack</p>
          <h2 className="mb-3 font-display text-4xl font-bold md:text-6xl">My current stack</h2>
          <p className="mb-12 text-muted">Tools and technologies I love working with right now.</p>
        </Reveal>

        <div className="flex flex-wrap justify-center gap-4">
          {STACK.map(({ label, icon: Icon, color, items, desc }, i) => (
            <Reveal key={label} delay={(i % 3) * 0.1} className="w-full sm:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.7rem)]">
              <SpotlightCard tilt={8} className="h-full p-7">
                <div
                  className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10"
                  style={{ color, background: `${color}1a`, boxShadow: `0 0 32px -8px ${color}` }}
                >
                  <Icon className="h-7 w-7" />
                </div>
                <p className="mb-1 font-mono text-[10px] uppercase tracking-widest text-muted">{label}</p>
                <p className="mb-2 font-display font-semibold">{items}</p>
                <p className="text-sm leading-relaxed text-soft">{desc}</p>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── Call to action ── */}
      <section className="mx-auto max-w-6xl px-6 pb-28 md:px-10">
        <Reveal>
          <SpotlightCard className="overflow-hidden px-6 py-20 text-center">
            <h2 className="mb-8 font-display text-4xl font-bold tracking-tight md:text-6xl">
              Have an idea? <span className="text-gradient">Let's build it.</span>
            </h2>
            <Magnetic>
              <Link to="/contact" className="btn-primary">
                Start a conversation <ArrowRight className="h-4 w-4" />
              </Link>
            </Magnetic>
          </SpotlightCard>
        </Reveal>
      </section>
    </main>
  )
}
