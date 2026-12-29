import { useLayoutEffect, useRef, useState } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import Projects from './pages/Projects'
import Contact from './pages/Contact'
import Backdrop from './scene/Backdrop'

function Portfolio() {
  const { pathname, hash, key } = useLocation()
  const [paused, setPaused] = useState(false)
  const [live, setLive] = useState(false)
  const [tour, setTour] = useState(false)
  const previous = useRef('')

  useLayoutEffect(() => {
    setTour(false)
    const section = hash && document.getElementById(hash.slice(1))
    if (section) section.scrollIntoView()
    else window.scrollTo({ top: 0, behavior: previous.current === pathname && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'instant' })
    previous.current = pathname
    const title = pathname === '/projects' ? 'Work' : pathname === '/contact' ? 'Contact' : 'Full-stack developer'
    document.title = 'Prarambha Khadka — ' + title
    // `key` changes on every click, so repeating a link scrolls there again.
  }, [pathname, hash, key])

  return (
    <>
      <Backdrop paused={paused} tour={tour} live={live} onLive={setLive} />
      <Navbar />
      <Routes>
        <Route path="/" element={<Home live={live} paused={paused} toggle={() => setPaused(value => !value)} onTour={setTour} />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/contact" element={<Contact />} />
      </Routes>
      <Footer />
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Portfolio />
    </BrowserRouter>
  )
}
