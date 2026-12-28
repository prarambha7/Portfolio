import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import type { Khumbu } from './khumbu'

const calm = '(prefers-reduced-motion: reduce)'

/**
 * The valley behind every page. A still picture shows first, and stays if the visitor
 * prefers reduced motion or the browser can't run the 3D scene.
 */
export default function Backdrop() {
  const { pathname } = useLocation()
  const canvas = useRef<HTMLCanvasElement>(null)
  const scene = useRef<Khumbu>()
  const [reduced, setReduced] = useState(() => window.matchMedia(calm).matches)
  const [live, setLive] = useState(false)

  useEffect(() => {
    const query = window.matchMedia(calm)
    const update = () => setReduced(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (reduced) return
    const controller = new AbortController()
    const { signal } = controller
    const element = canvas.current!
    element.addEventListener('webglcontextlost', () => setLive(false), { signal })
    element.addEventListener('webglcontextrestored', () => setLive(true), { signal })
    import('./khumbu')
      .then(({ mountKhumbu }) => signal.aborted ? undefined : mountKhumbu(element, signal))
      .then(mounted => {
        if (!mounted || signal.aborted) return
        scene.current = mounted
        setLive(true)
      })
      .catch(() => { if (!signal.aborted) setLive(false) })
    return () => {
      controller.abort()
      scene.current = undefined
      setLive(false)
    }
  }, [reduced])

  // Runs after the new page is in the document, so the camera can find its views.
  useEffect(() => { scene.current?.refresh() }, [pathname, live])
  useEffect(() => {
    document.documentElement.classList.toggle('is-live', live)
    return () => document.documentElement.classList.remove('is-live')
  }, [live])

  const still = pathname === '/contact' ? 'dawn' : 'night'
  return (
    <div className="backdrop" aria-hidden="true">
      <picture>
        <source media="(max-aspect-ratio: 9/10)" srcSet={`/khumbu/${still}-tall.webp`} />
        <img src={`/khumbu/${still}.webp`} alt="" />
      </picture>
      {!reduced && <canvas ref={canvas} className={live ? 'live' : ''} />}
    </div>
  )
}
