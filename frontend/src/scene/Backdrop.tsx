import { useEffect, useRef, useSyncExternalStore } from 'react'
import { useLocation } from 'react-router-dom'
import type { Theme } from '../theme'
import { startScene } from './controller'

const calm = '(prefers-reduced-motion: reduce)'

function subscribeToMotion(update: () => void) {
  const query = window.matchMedia(calm)
  query.addEventListener('change', update)
  return () => query.removeEventListener('change', update)
}

interface Props {
  theme: Theme
  paused: boolean
  tour: boolean
  live: boolean
  onLive: (live: boolean) => void
}

export default function Backdrop({ theme, paused, tour, live, onLive }: Props) {
  const { pathname } = useLocation()
  const container = useRef<HTMLDivElement>(null)
  const scene = useRef<ReturnType<typeof startScene>>()
  const reduced = useSyncExternalStore(
    subscribeToMotion,
    () => window.matchMedia(calm).matches,
    () => true,
  )

  useEffect(() => {
    if (reduced) return
    scene.current = startScene(container.current!, onLive)
    return () => {
      scene.current?.dispose()
      scene.current = undefined
    }
  }, [reduced, onLive])

  useEffect(() => {
    scene.current?.refresh()
  }, [pathname, reduced, live])
  useEffect(() => {
    scene.current?.configure(paused, tour, theme)
  }, [reduced, paused, tour, theme])

  const still = /^\/contact\/?$/.test(pathname) ? 'dusk' : pathname === '/' ? 'sunset' : 'night'
  return <div ref={container} className="backdrop" data-still={still} data-paused={paused} aria-hidden="true" />
}
