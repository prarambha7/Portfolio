import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDown, ArrowRight, ArrowUpRight, Download, Globe } from 'lucide-react'
import Computer, { useComputer } from '../components/Computer'
import { Socials } from '../components/Footer'
import ProjectPreview from '../components/ProjectPreview'
import { PROJECTS } from '../projects'

const selected = PROJECTS.filter(project => project.preview?.onHome)
const shots = selected.map(project => '/work/' + project.preview!.image + '.webp')

// Each stop lines up with a part of the computer in components/computerScene.ts.
const stack = [
  { part: 'The screen', title: 'Frontend', text: 'What people see and touch. I build it with React, TypeScript and Tailwind CSS.' },
  { part: 'The board', title: 'Backend', text: 'Where the work happens. Node.js and Express handle bookings, orders and logins.' },
  { part: 'The disk', title: 'Database', text: 'Where it’s all kept. MongoDB and Mongoose store the menus, stock and messages.' },
]

const nepaliTime = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Kathmandu', hour: '2-digit', minute: '2-digit', second: '2-digit',
})

function LocalTime() {
  const [time, setTime] = useState(() => nepaliTime.format(new Date()))
  useEffect(() => {
    const timer = setInterval(() => setTime(nepaliTime.format(new Date())), 1000)
    return () => clearInterval(timer)
  }, [])
  return (
    <span className="local-time mono">
      <Globe size={17} aria-hidden="true" /> Lalitpur, NP <span>/</span> {time}
    </span>
  )
}

/** Keeps the square full stop on the same line as the last word. */
function Title({ text }: { text: string }) {
  const words = text.split(' ')
  const last = words.pop()
  return <>{words.join(' ')} <span className="unbroken">{last}<span className="period">.</span></span></>
}

function WorkCards() {
  return (
    <section id="work" className="wrap section">
      <div className="section-title">
        <h2>Selected work<span className="period">.</span></h2>
        <Link className="text-link" to="/projects">All projects <ArrowRight size={19} /></Link>
      </div>
      <div className="previews">
        {selected.map(project => <ProjectPreview key={project.id} project={project} />)}
      </div>
    </section>
  )
}

/** The scroll sequence: the computer comes apart, then shows projects on its screen. */
function Tour() {
  return (
    <>
      <section aria-label="What I work with">
        {stack.map(({ part, title, text }) => (
          <div className="stop wrap" data-stop key={title}>
            <div className="copy">
              <p className="mono">{part}</p>
              <h2>{title}<span className="period">.</span></h2>
              <p className="lead">{text}</p>
            </div>
          </div>
        ))}
      </section>
      <section id="work" aria-labelledby="work-title">
        {selected.map((project, i) => (
          <div className="stop wrap" data-stop key={project.id}>
            <div className="copy">
              {i === 0 && <h2 id="work-title" className="kicker">Selected work</h2>}
              <h3><Title text={project.title} /></h3>
              <p className="lead"><strong>{project.preview!.category}</strong><br />{project.tech.join(', ')}</p>
              <div className="actions">
                <a href={project.live} target="_blank" rel="noreferrer" className="button primary"
                  aria-label={'Visit ' + project.title}>
                  Visit site <ArrowUpRight size={18} />
                </a>
                {i === selected.length - 1 && (
                  <Link className="button secondary" to="/projects">All projects <ArrowRight size={18} /></Link>
                )}
              </div>
            </div>
          </div>
        ))}
      </section>
    </>
  )
}

export default function Home() {
  const { root, stage, animated, ready } = useComputer(shots)
  return (
    <main>
      <div className={animated ? 'journey is-animated' : 'journey'} ref={root}>
        {stage}
        <section className="hero wrap" aria-labelledby="intro" data-stop>
          <div className="intro">
            <p className="availability mono">Available for work</p>
            <h1 id="intro">Prarambha<br />Khadka<span className="period">.</span></h1>
            <p className="lead">
              <strong>Full-stack developer</strong> based in Nepal.<br />
              I build web apps with React and Node.js.
            </p>
            <div className="actions">
              <Link to="/#work" className="button primary">View my work <ArrowDown size={18} /></Link>
              <a href="/prarambha.pdf" download className="button secondary">Download CV <Download size={17} /></a>
            </div>
          </div>
          <Computer ready={ready} animated={animated} />
          <div className="hero-end" data-fade>
            <Socials />
            <LocalTime />
          </div>
        </section>
        {animated && <Tour />}
      </div>
      {!animated && <WorkCards />}

      <section id="about" className="wrap section about">
        <img loading="lazy" src="/prarambha.jpg" alt="Prarambha Khadka" />
        <div>
          <h2>About me<span className="period">.</span></h2>
          <p>I’m Prarambha, a self-taught developer from Lalitpur. I work on both sides of a web app, from the pages customers see to the tools a team uses after a sale.</p>
          <p>That’s taken me from restaurant bookings in Amsterdam to online stores in Nepal. These days I’m learning more about system design, usually with a cup of Nepali tea nearby.</p>
          <dl>
            <div><dt>Frontend</dt><dd>React, TypeScript, JavaScript, Tailwind CSS</dd></div>
            <div><dt>Backend</dt><dd>Node.js, Express, MongoDB, Mongoose</dd></div>
            <div><dt>Tools</dt><dd>Git, VS Code, Postman</dd></div>
          </dl>
        </div>
      </section>
    </main>
  )
}
