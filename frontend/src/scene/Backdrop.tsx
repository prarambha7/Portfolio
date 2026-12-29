import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import type { Lalitpur } from './lalitpur'

const calm = '(prefers-reduced-motion: reduce)'

interface Props {
  paused: boolean
  tour: boolean
  live: boolean
  onLive: (live: boolean) => void
}

export default function Backdrop({ paused, tour, live, onLive }: Props) {
  const { pathname } = useLocation()
  const canvas = useRef<HTMLCanvasElement>(null)
  const scene = useRef<Lalitpur>()
  const [reduced, setReduced] = useState(() => window.matchMedia(calm).matches)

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
    element.addEventListener('webglcontextlost', () => onLive(false), { signal })
    element.addEventListener('webglcontextrestored', () => onLive(true), { signal })
    import('./lalitpur')
      .then(({ mountLalitpur }) => (signal.aborted ? undefined : mountLalitpur(element, signal)))
      .then((mounted) => {
        if (!mounted || signal.aborted) return
        scene.current = mounted
        onLive(true)
      })
      .catch(() => {
        if (!signal.aborted) onLive(false)
      })
    return () => {
      controller.abort()
      scene.current = undefined
      onLive(false)
    }
  }, [reduced, onLive])

  // Runs after the new page is in the document, so the camera can find its views.
  useEffect(() => {
    scene.current?.refresh()
  }, [pathname, live])
  useEffect(() => {
    scene.current?.configure(paused, tour)
  }, [live, paused, tour])

  const still = pathname === '/contact' ? 'dusk' : pathname === '/' ? 'sunset' : 'night'
  return (
    <div className="backdrop" data-paused={paused} aria-hidden="true">
      <picture>
        <source media="(max-aspect-ratio: 9/10)" srcSet={`/lalitpur/${still}-tall.webp`} />
        <img src={`/lalitpur/${still}.webp`} alt="" />
      </picture>
      {!reduced && <canvas ref={canvas} className={live ? 'live' : ''} />}
    </div>
  )
}
