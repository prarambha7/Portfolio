type Point = [x: number, y: number, z: number]

/**
 * Where the camera stands and looks, in kilometres from Ama Dablam: x is east, y is
 * height (stretched by 1.3) and z is south. `dawn` runs from 0 at night to 1 at sunrise.
 */
export interface View {
  from: Point
  look: Point
  dawn: number
  wide?: number
  /** Overrides for tall screens. */
  portrait?: Point
  tall?: number
}

export const VIEWS: Record<string, View> = {
  night: { from: [-8.5, 7.35, 1.1], look: [2, 8.4, -4], dawn: 0, portrait: [2, 8.3, -1.6], tall: 46 },
  work1: { from: [-6.4, 7.4, -.2], look: [3, 8.3, -7], dawn: .16 },
  work2: { from: [-5.2, 7.5, -1.2], look: [3, 8.4, -8], dawn: .34 },
  work3: { from: [-4.2, 7.6, -2.4], look: [4, 8, -6], dawn: .52 },
  early: { from: [-3.8, 7.6, -3], look: [6, 8, -5], dawn: .72 },
  dawn: { from: [-3.4, 7.6, -3.2], look: [8, 7.9, -2], dawn: 1, wide: 45, portrait: [8, 7.7, -2.2], tall: 54 },
  range: { from: [-7.4, 7.6, -1.5], look: [3, 8.2, -9], dawn: .1 },
}

/** Where strings of prayer flags are tied, as pairs of ends. */
export const FLAGS: [Point, Point][] = [
  [[-7.92, 7.36, .72], [-8.16, 7.40, 1.26]],
]
