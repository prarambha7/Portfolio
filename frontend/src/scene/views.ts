type Point = [x: number, y: number, z: number]

/** Dusk runs from the last light of the sun (0) to full night (1). */
export interface View {
  from: Point
  look: Point
  dusk: number
  wide?: number
  portrait?: Point
  tall?: number
}

export const VIEWS: Record<string, View> = {
  sunset: { from: [5.8, 8.1, 17.5], look: [-7.2, 9.95, 0], dusk: 0, wide: 41, portrait: [-1.25, 15.9, 0], tall: 51 },
  work1: { from: [1.2, 12.3, 21], look: [-1, 10.4, -4], dusk: 0.34 },
  work2: { from: [-5.4, 15, 16], look: [0.9, 9.7, -5], dusk: 0.59 },
  work3: { from: [-7, 13.4, 15], look: [2.7, 8.9, -5], dusk: 0.7 },
  early: { from: [-4, 11, 15.8], look: [0.6, 9.8, -6], dusk: 0.89 },
  night: { from: [8.9, 9.3, 16.7], look: [-6.7, 10.2, -4], dusk: 1, wide: 45, portrait: [0, 12.3, 0], tall: 59 },
  range: { from: [-4, 12.4, 23], look: [3, 11.7, -3], dusk: 0.86 },
  contact: { from: [-6, 10.6, 21.3], look: [1.9, 13.9, 0], dusk: 0.75, wide: 43, portrait: [-2.9, 14, 0], tall: 54 },
}
