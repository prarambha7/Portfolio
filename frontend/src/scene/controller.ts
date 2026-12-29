import type { Theme } from '../theme'

export interface SceneSettings {
  width: number
  height: number
  dpr: number
  visible: boolean
  paused: boolean
  tour: boolean
  theme: Theme
  pointer: [number, number]
  from: string
  to: string
  progress: number
  override?: number[] | null
}

export type SceneMessage = { canvas?: OffscreenCanvas; settings: SceneSettings }

// Keep all DOM access on the page. The worker only needs the current two views
// and a fraction, even when the user scrolls the whole portfolio in one swipe.
export function startScene(container: HTMLElement, live: (ready: boolean) => void) {
  const canvas = document.createElement('canvas')
  if (!canvas.transferControlToOffscreen || !window.Worker) return

  let worker: Worker
  try {
    worker = new Worker(new URL('./renderer.worker.ts', import.meta.url), { type: 'module' })
  } catch {
    // A restrictive content security policy may block workers.
    return
  }
  const events = new AbortController()
  const { signal } = events
  const options = { signal, passive: true }
  let ready = false
  let sent = false
  let cached = false
  let resting = false
  let scrollTimer = 0
  let pending = 0
  let stops: { center: number; view: string }[] = []
  const settings: SceneSettings = {
    width: 0,
    height: 0,
    dpr: 1,
    visible: !document.hidden,
    theme: 'sunset',
    paused: false,
    tour: false,
    pointer: [0, 0],
    from: 'sunset',
    to: 'sunset',
    progress: 0,
  }

  function send() {
    pending = 0
    if (!sent) {
      try {
        const surface = canvas.transferControlToOffscreen()
        worker.postMessage({ canvas: surface, settings }, [surface])
        sent = true
      } catch {
        dispose()
      }
    } else if (ready) worker.postMessage({ settings })
  }

  function schedule() {
    if (!pending && !signal.aborted) pending = requestAnimationFrame(send)
  }

  function updateVisibility() {
    settings.visible = !document.hidden && !resting && !scrollTimer
  }

  function progress() {
    // Redrawing the buildings during a scroll can stall software WebGL.
    // Reuse the opening view and fade it out as the hero leaves the screen.
    const fixed = cached && stops[0]?.view === 'sunset'
    const rest = fixed && !settings.tour && window.scrollY >= settings.height * 0.8
    if (rest !== resting) {
      resting = rest
      container.classList.toggle('resting', resting)
      updateVisibility()
    }
    if (fixed) {
      settings.from = settings.to = 'sunset'
      settings.progress = 0
      schedule()
      return
    }
    const middle = window.scrollY + settings.height / 2
    let i = 0
    while (i < stops.length - 1 && stops[i + 1].center <= middle) i++
    const here = stops[i]
    const next = stops[i + 1]
    settings.from = here?.view ?? 'sunset'
    settings.to = next?.view ?? settings.from
    settings.progress = next ? Math.max(0, (middle - here.center) / Math.max(1, next.center - here.center)) : 0
    schedule()
  }

  function scroll() {
    if (cached && !settings.tour) {
      // Give the browser the full frame budget while the page is moving.
      clearTimeout(scrollTimer)
      scrollTimer = window.setTimeout(() => {
        scrollTimer = 0
        updateVisibility()
        schedule()
      }, 120)
      updateVisibility()
    }
    progress()
  }

  function measure() {
    settings.width = container.clientWidth
    settings.height = container.clientHeight
    settings.dpr = window.devicePixelRatio
    stops = Array.from(document.querySelectorAll<HTMLElement>('[data-view]'), (element) => {
      // offsetTop is unaffected by the gallery entrance and hover animations.
      let center = element.offsetHeight / 2
      for (let node: HTMLElement | null = element; node; node = node.offsetParent as HTMLElement | null)
        center += node.offsetTop
      return { center, view: element.dataset.view! }
    })
    progress()
  }

  const observer = new ResizeObserver(measure)
  function refresh() {
    observer.disconnect()
    observer.observe(container)
    document.querySelectorAll('main, [data-view]').forEach((element) => observer.observe(element))
    measure()
  }
  function dispose() {
    if (signal.aborted) return
    events.abort()
    clearTimeout(scrollTimer)
    cancelAnimationFrame(pending)
    observer.disconnect()
    worker.terminate()
    canvas.remove()
    container.classList.remove('resting')
    live(false)
    if (import.meta.env.DEV) Reflect.deleteProperty(window, 'lalitpur')
  }
  worker.onerror = dispose
  worker.onmessage = ({ data }) => {
    if (data === 'unsupported') return dispose()
    if (data === 'cached') {
      cached = true
      progress()
      return
    }
    ready = data === 'ready'
    canvas.classList.toggle('live', ready)
    live(ready)
    if (ready) schedule()
  }
  document.addEventListener(
    'visibilitychange',
    () => {
      updateVisibility()
      if (sent && ready) worker.postMessage({ settings })
    },
    options,
  )
  window.addEventListener('scroll', scroll, options)
  window.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType !== 'mouse' || settings.paused || !settings.visible) return
      settings.pointer = [(event.clientX / settings.width) * 2 - 1, (event.clientY / settings.height) * 2 - 1]
      schedule()
    },
    options,
  )

  if (import.meta.env.DEV) {
    Object.assign(window, {
      lalitpur: (view: number[] | null) => {
        settings.override = view
        schedule()
      },
    })
  }

  container.append(canvas)
  return {
    refresh,
    dispose,
    configure(paused: boolean, tour: boolean, theme: Theme) {
      Object.assign(settings, { paused, tour, theme })
      progress()
    },
  }
}
