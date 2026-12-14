import type { PointerEvent, ReactNode } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'

interface Props {
  children: ReactNode
  className?: string
  /** Maximum tilt in degrees; 0 disables it */
  tilt?: number
}

export default function SpotlightCard({ children, className = '', tilt = 0 }: Props) {
  const reduce = useReducedMotion()
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const rotateX = useSpring(x, { stiffness: 180, damping: 18 })
  const rotateY = useSpring(y, { stiffness: 180, damping: 18 })

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget
    const rect = el.getBoundingClientRect()
    const px = e.clientX - rect.left
    const py = e.clientY - rect.top
    el.style.setProperty('--x', `${px}px`)
    el.style.setProperty('--y', `${py}px`)
    if (!tilt || reduce || e.pointerType !== 'mouse') return
    x.set((0.5 - py / rect.height) * tilt)
    y.set((px / rect.width - 0.5) * tilt)
  }

  const onLeave = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <motion.div
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      className={`spotlight glass relative rounded-3xl transition-colors duration-300 hover:border-violet/40 ${className}`}
    >
      {children}
    </motion.div>
  )
}
