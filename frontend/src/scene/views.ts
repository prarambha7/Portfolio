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
  sunset: { from: [0.4, 9.65, 30.25], look: [-5.86, 10.78, 0], dusk: 0, wide: 43, portrait: [1.14, 20.94, 0], tall: 62 },
  work1: { from: [1.9, 13.4, 21.6], look: [-1.2, 8.6, -7], dusk: 0.34, wide: 47 },
  work2: { from: [2, 15.8, 14.9], look: [-2, 6.7, -8], dusk: 0.59, wide: 50 },
  work3: { from: [-3, 14.6, 15.6], look: [2.7, 8.9, -5], dusk: 0.7 },
  early: { from: [-4, 11, 18.6], look: [1.6, 9.8, -6], dusk: 0.89 },
  night: { from: [-2.9, 9.24, 27.1], look: [0.27, 11.1, -4], dusk: 1, wide: 43, portrait: [3.1, 15.8, 0], tall: 54 },
  range: { from: [-4, 12.4, 28], look: [3, 11.7, -3], dusk: 0.86 },
  contact: { from: [-3, 10.6, 28], look: [4.7, 15.4, 0], dusk: 0.75, wide: 43, portrait: [1, 17, 0], tall: 54 },
}
