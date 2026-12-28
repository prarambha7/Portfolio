import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDown, ArrowRight, ArrowUpRight, Download } from 'lucide-react'
import { PROJECTS, type Project } from '../projects'

// Sites people can open come first, then the ones that are down.
const order = (project: Project) => project.offline ? 1 : project.live && project.live !== '/' ? 0 : 2
const projects = [...PROJECTS].sort((a, b) => order(a) - order(b))
// The camera moves on as these rows scroll past.
const views: Record<number, string> = { 1: 'work1', 6: 'work2', 12: 'work3' }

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
  const [time, setTime] = useState(() => nepaliTime.format(new Date()))
  useEffect(() => {
    const timer = setInterval(() => setTime(nepaliTime.format(new Date())), 5000)
    return () => clearInterval(timer)
  }, [])
  return <>{time}</>
}

// `data-view` names the camera position in scene/views.ts for each part of the page.
export default function Home() {
  return (
    <main>
      <section className="hero" data-view="night" aria-labelledby="name">
        <h1 id="name" data-sky-title>
          <span data-line>Prarambha</span> <span data-line>Khadka</span>
        </h1>
        <div className="hero-foot">
          <div>
            <p className="lead">Full-stack developer in Nepal. I build web apps with React and Node.js.</p>
            <div className="actions">
              <Link to="/#work" className="button primary">See my work <ArrowDown size={18} /></Link>
              <a href="/prarambha.pdf" download className="button">Download CV <Download size={17} /></a>
            </div>
          </div>
          <dl className="facts">
            <div><dt>Status</dt><dd className="available">Available for work</dd></div>
            <div><dt>Lalitpur</dt><dd><LocalTime /></dd></div>
            <div><dt>The view</dt><dd>Everest and Ama Dablam</dd></div>
          </dl>
        </div>
      </section>

      <section id="work" className="work" aria-labelledby="work-title">
        <h2 id="work-title">Projects</h2>
        <div className="sheet list">
          <ul>
            {projects.map((project, i) => {
              const row = <><strong>{project.title}</strong><span>{project.kind}</span></>
              return (
                <li key={project.id} data-view={views[i]}>
                  {order(project) === 0
                    ? <a href={project.live} target="_blank" rel="noreferrer">{row}<ArrowUpRight size={22} aria-label="Visit site" /></a>
                    : <div>{row}{project.offline && <em>Offline now</em>}</div>}
                </li>
              )
            })}
          </ul>
          <Link className="button" to="/projects">Project details <ArrowRight size={18} /></Link>
        </div>
      </section>

      <section id="about" className="about" data-view="early" aria-labelledby="about-title">
        <div className="sheet">
          <figure className="portrait"><img loading="lazy" src="/prarambha.jpg" alt="Prarambha Khadka" /></figure>
          <div className="bio">
            <p className="devanagari" lang="ne" aria-hidden="true">प्रारम्भ</p>
            <h2 id="about-title">My name means “beginning”</h2>
            <p>I’m Prarambha, a self-taught developer from Lalitpur. I work on both sides of a web app, from the pages customers see to the tools a team uses after a sale.</p>
            <p>That’s taken me from restaurant bookings in Amsterdam to online stores in Nepal. These days I’m learning more about system design, usually with a cup of Nepali tea nearby.</p>
            <dl className="stack">
              {stack.map(({ title, text }) => <div key={title}><dt>{title}</dt><dd>{text}</dd></div>)}
            </dl>
          </div>
        </div>
      </section>

      <section className="closing" data-view="dawn" aria-labelledby="talk">
        <h2 id="talk">Let’s start something</h2>
        <p className="lead">Have a project in mind or a role to discuss?</p>
        <div className="actions">
          <Link to="/contact" className="button primary">Send a message <ArrowRight size={18} /></Link>
          <a href={'mailto:' + email} className="button">{email}</a>
        </div>
      </section>
    </main>
  )
}
