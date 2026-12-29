import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { BrowserRouter, Link, Routes, Route, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import { MusicProvider } from './components/Music'
import Footer from './components/Footer'
import Home from './pages/Home'
import Projects from './pages/Projects'
import Contact from './pages/Contact'
import Backdrop from './scene/Backdrop'
import { PageMetadata } from './seo'
import { useTheme } from './theme'

const useBrowserLayoutEffect = import.meta.env.SSR ? useEffect : useLayoutEffect

export function Portfolio() {
  const { pathname, hash, key } = useLocation()
  const { theme, chooseTheme } = useTheme()
  const [paused, setPaused] = useState(false)
  const [live, setLive] = useState(false)
  const [tour, setTour] = useState(false)
  const previous = useRef('')

  useBrowserLayoutEffect(() => {
    setTour(false)
    const section = hash && document.getElementById(hash.slice(1))
    if (section instanceof HTMLDetailsElement) section.open = true
    if (section) section.scrollIntoView()
    else
      window.scrollTo({
        top: 0,
        behavior:
          previous.current === pathname && !matchMedia('(prefers-reduced-motion: reduce)').matches
            ? 'smooth'
            : 'instant',
      })
    previous.current = pathname
    // `key` changes on every click, so repeating a link scrolls there again.
  }, [pathname, hash, key])

  return (
    <MusicProvider>
      <PageMetadata />
      <Backdrop theme={theme} paused={paused} tour={tour} live={live} onLive={setLive} />
      <Navbar theme={theme} chooseTheme={chooseTheme} />
      <Routes>
        <Route
          path="/"
          element={<Home live={live} paused={paused} toggle={() => setPaused((value) => !value)} onTour={setTour} />}
        />
        <Route path="/projects" element={<Projects />} />
        <Route path="/contact" element={<Contact />} />
        <Route
          path="*"
          element={
            <main className="page missing">
              <p className="eyebrow">404</p>
              <h1>
                Page not found<span>.</span>
              </h1>
              <p className="lead">This link may be out of date. You can still browse my work or get in touch.</p>
              <div className="actions">
                <Link className="button primary" to="/">
                  Home
                </Link>
                <Link className="button" to="/projects/">
                  View projects
                </Link>
              </div>
            </main>
          }
        />
      </Routes>
      <Footer />
    </MusicProvider>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Portfolio />
    </BrowserRouter>
  )
}
