import { useEffect, useRef, useState } from 'react'

const calm = '(prefers-reduced-motion: reduce)'

function supportsWebGL() {
  const gl = document.createElement('canvas').getContext('webgl2')
  gl?.getExtension('WEBGL_lose_context')?.loseContext()
  return Boolean(gl)
}
let webgl: boolean | undefined

/**
 * Loads the 3D scene into a canvas that stays pinned behind `root`. `animated` is
 * known on the first render, so the page has its final height before the scene loads.
 */
export function useComputer(shots: string[]) {
  const root = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [reduced, setReduced] = useState(() => window.matchMedia(calm).matches)
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading')
  webgl ??= supportsWebGL()
  const animated = webgl && !reduced && state !== 'failed'

  useEffect(() => {
    const query = window.matchMedia(calm)
    const update = () => setReduced(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  const failed = state === 'failed'
  useEffect(() => {
    if (!webgl || failed) return
    const controller = new AbortController()
    const { signal } = controller
    const element = canvas.current!
    element.addEventListener('webglcontextlost', () => setState('loading'), { signal })
    element.addEventListener('webglcontextrestored', () => setState('ready'), { signal })
    import('./computerScene')
      .then(({ mountComputer }) => signal.aborted ? undefined :
        mountComputer({ root: root.current!, canvas: element, shots, animated, signal }))
      .then(() => { if (!signal.aborted) setState('ready') })
      .catch(() => { if (!signal.aborted) setState('failed') })
    return () => {
      controller.abort()
      setState(current => current === 'failed' ? current : 'loading')
    }
  }, [animated, failed, shots])

  // A fresh canvas for each mode, since a disposed renderer keeps its context.
  const stage = (
    <div className="stage" aria-hidden="true">
      <canvas key={String(animated)} ref={canvas} className={state === 'ready' ? 'ready' : ''} />
    </div>
  )
  return { root, stage, animated, ready: state === 'ready' }
}

/** The computer's place in the hero. The pinned canvas draws the model over it. */
export default function Computer({ ready, animated }: { ready: boolean; animated: boolean }) {
  return (
    <div
      className={ready ? 'computer ready' : 'computer'}
      data-fade
      role={ready ? 'button' : undefined}
      tabIndex={ready ? 0 : undefined}
      aria-label={ready ? 'Smiling computer. Drag or use arrow keys to rotate. Click or press Enter for a heart.' : undefined}
    >
      <div className="computer-shadow" aria-hidden="true" />
      <svg className="pixels" viewBox="0 0 64 54" fill="currentColor" aria-hidden="true">
        <path d="M16 0h6v11h6v5h10v6H28v5h-6v11h-6V27h-6v-5H0v-6h10v-5h6z" />
        <path d="M47 31h4v8h8v4h-8v8h-4v-8h-8v-4h8z" />
      </svg>
      {!ready && <img className="poster" src="/computer/poster.webp" alt="A retro computer with a smiling pixel face" />}
      {ready && (
        <span aria-hidden="true" className="drag-note">
          <svg width="72" height="56" viewBox="0 0 72 56" fill="none">
            <path d="M68 45Q22 54 9 7M6 24 8 5Q15 12 25 14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>Drag me!{animated && <span className="type-note"><br />Or type something</span>}</span>
        </span>
      )}
    </div>
  )
}
