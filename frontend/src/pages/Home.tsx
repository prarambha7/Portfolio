import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDownRight, ArrowRight, ArrowUpRight, Download, Expand, MapPin, Mouse, Pause, Play, X } from 'lucide-react'
import { Socials } from '../components/Footer'
import { MusicButton } from '../components/Music'
import Cover from '../components/Cover'
import { PROJECTS } from '../projects'

const featured = PROJECTS.filter(project => project.preview)
const galleryViews = ['work1', 'work2', 'work3']

function tilt(event: PointerEvent<HTMLAnchorElement>) {
  if (event.pointerType !== 'mouse') return
  const card = event.currentTarget
  const box = card.getBoundingClientRect()
  card.style.setProperty('--rotate-y', (event.clientX - box.left) / box.width * 12 - 6 + 'deg')
  card.style.setProperty('--rotate-x', 6 - (event.clientY - box.top) / box.height * 12 + 'deg')
}

const email = 'prarambhakhadka@gmail.com'

const stack = [
  { title: 'Frontend', text: 'React, TypeScript, JavaScript, Tailwind CSS' },
  { title: 'Backend', text: 'Node.js, Express, MongoDB, Mongoose' },
  { title: 'Tools', text: 'Git, VS Code, Postman' },
]

const nepaliTime = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Kathmandu', hour: 'numeric', minute: '2-digit',
})

function LocalTime() {
  const [time, setTime] = useState('')
  useEffect(() => {
    setTime(nepaliTime.format(new Date()))
    const timer = setInterval(() => setTime(nepaliTime.format(new Date())), 5000)
    return () => clearInterval(timer)
  }, [])
  return <>{time}</>
}

function NepalFlag() {
  return (
    <svg className="flag" viewBox="0 0 26 30" aria-hidden="true">
      <path d="M2 1.8 22.5 15H12l10.5 12.5H2Z" fill="#ff2548" stroke="#486dff" strokeWidth="1.6" />
      <path d="M5.1 9.3a3.8 3.8 0 0 0 6.7 0 3.4 3.4 0 0 1-6.7 0M8.5 17l.8 1.7 1.7-.8-.3 1.9 2 .3-1.6 1.2 1.3 1.5-2-.2-.1 2-1.8-1.2-1.6 1.2-.1-2-2 .2 1.3-1.5-1.6-1.2 2-.3-.3-1.9 1.7.8Z" fill="white" />
      <circle cx="8.5" cy="10" r="1.45" fill="white" />
    </svg>
  )
}

interface Props { live: boolean; paused: boolean; toggle: () => void; onTour: (open: boolean) => void }

export default function Home({ live, paused, toggle, onTour }: Props) {
  const panorama = useRef<HTMLDialogElement>(null)
  const motionLabel = paused ? 'Play animation' : 'Pause animation'
  const motion = live && (
    <button className="motion" aria-label={motionLabel} title={motionLabel} onClick={toggle}>
      {paused ? <Play size={14} fill="currentColor" /> : <Pause size={14} fill="currentColor" />}
    </button>
  )
  useEffect(() => {
    if (!live) panorama.current?.close()
  }, [live])
  return (
    <main className={paused ? 'paused' : ''}>
      <dialog className="city-view" aria-label="Lalitpur city view" ref={panorama} onClose={() => onTour(false)}>
        <div className="tour-controls">
          <MusicButton />
          <button className="button" onClick={() => panorama.current?.close()}><X size={17} /> Close</button>
        </div>
        <div>
          <h2>Patan, Lalitpur<span>.</span></h2>
          {motion}
        </div>
      </dialog>
      <section className="hero" data-view="sunset" aria-labelledby="name">
        <div className="intro">
          <p className="eyebrow">Namaste, I’m</p>
          <h1 id="name">Prarambha <br />Khadka<span>.</span></h1>
          <p className="role"><strong>Full-stack developer</strong> based in Nepal <NepalFlag /></p>
          <div className="actions">
            <Link to="/#work" className="button primary">View my work <ArrowDownRight size={19} /></Link>
            <a href="/prarambha.pdf" download className="button">Download CV <Download size={17} /></a>
          </div>
        </div>
        <div className="hero-foot">
          <Socials />
          <Link to="/#work" className="scroll-cue"><Mouse size={20} strokeWidth={1.5} /> Scroll to explore</Link>
          <div className="local">
            {live ? (
              <button className="city-link" aria-label="Explore Lalitpur in 3D" title="Explore Lalitpur in 3D"
                onClick={() => { panorama.current?.showModal(); onTour(true) }}>
                <MapPin size={15} /> <span>Explore Lalitpur</span> <Expand size={14} />
              </button>
            ) : <span><MapPin size={15} /> Lalitpur, NP</span>}
            <span className="local-clock"><LocalTime /></span>
            {motion}
          </div>
        </div>
      </section>

      <section id="work" className="work" aria-labelledby="work-title">
        <div className="section-title">
          <h2 id="work-title">Selected work<span>.</span></h2>
          <Link className="button" to="/projects/">All projects <ArrowRight size={18} /></Link>
        </div>
        <div className="gallery">
          {featured.map((project, i) => (
            <Link key={project.id} to={'/projects/#project-' + project.id} className="showcase"
              data-view={i % 2 === 0 ? galleryViews[i / 2] : undefined} onPointerMove={paused ? undefined : tilt}>
              <Cover project={project} />
              <div className="caption">
                <div><h3>{project.title}</h3><p>{project.kind}</p></div>
                <ArrowUpRight size={24} />
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section id="about" className="about" data-view="early" aria-labelledby="about-title">
        <div className="sheet">
          <figure className="portrait"><img loading="lazy" src="/prarambha.jpg" alt="Prarambha Khadka" width="1067" height="1600" /></figure>
          <div className="bio">
            <p className="devanagari" lang="ne" aria-hidden="true">प्रारम्भ</p>
            <h2 id="about-title">My name means “beginning”</h2>
            <p>I’m Prarambha, a self-taught full-stack developer from Lalitpur, Nepal. I build customer-facing pages in React and the Node.js tools teams use to manage bookings, orders and stock.</p>
            <p>That’s taken me from restaurant bookings in Amsterdam to online stores in Nepal. These days I’m learning more about system design, usually with a cup of Nepali tea nearby.</p>
            <dl className="stack">
              {stack.map(({ title, text }) => <div key={title}><dt>{title}</dt><dd>{text}</dd></div>)}
            </dl>
          </div>
        </div>
      </section>

      <section className="closing" data-view="night" aria-labelledby="talk">
        {!live && (
          <picture className="night-view" aria-hidden="true">
            <source media="(max-aspect-ratio: 9/10)" srcSet="/lalitpur/night-tall.webp" />
            <img loading="lazy" src="/lalitpur/night.webp" alt="" />
          </picture>
        )}
        <h2 id="talk">Let’s start something</h2>
        <p className="lead">Have a project in mind or a role to discuss?</p>
        <div className="actions">
          <Link to="/contact/" className="button primary">Send a message <ArrowRight size={18} /></Link>
          <a href={'mailto:' + email} className="button">{email}</a>
        </div>
      </section>
    </main>
  )
}
