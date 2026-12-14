import { useEffect, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'

/** Trailing ring for mouse users. The native cursor stays visible. */
export default function Cursor() {
  const [enabled] = useState(
    () => window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches,
  )
  const [hovering, setHovering] = useState(false)
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const sx = useSpring(x, { stiffness: 300, damping: 28, mass: 0.6 })
  const sy = useSpring(y, { stiffness: 300, damping: 28, mass: 0.6 })

  useEffect(() => {
    if (!enabled) return
    const move = (e: PointerEvent) => {
      x.set(e.clientX)
      y.set(e.clientY)
    }
    // Delegated, so elements added by later routes are covered too
    const over = (e: PointerEvent) => {
      setHovering(!!(e.target as Element).closest('a, button, input, textarea'))
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerover', over)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerover', over)
    }
  }, [enabled, x, y])

  if (!enabled) return null

  return (
    <motion.div aria-hidden className="pointer-events-none fixed left-0 top-0 z-[70]" style={{ x: sx, y: sy }}>
      <div
        className={`-translate-x-1/2 -translate-y-1/2 rounded-full border transition-all duration-200 ${
          hovering ? 'h-14 w-14 border-cyan bg-cyan/10' : 'h-8 w-8 border-violet/70'
        }`}
      />
    </motion.div>
  )
}
