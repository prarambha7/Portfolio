import { BufferGeometry, Float32BufferAttribute } from 'three'

type Point = [number, number, number]
const { sin, cos, PI } = Math
const timber = 0x362135,
  tile = 0x343047,
  copper = 0xd48646,
  brick = 0xa94c37
const stone = 0xb8977b,
  night = 0x141627,
  gold = 0xffbe5d
const SOLID = 0,
  MASONRY = 1,
  ROOF = 2,
  HOUSES = 3,
  LIGHT = 4,
  LATTICE = 5

/** One indexed mesh for the square, temple roofs, galleries and surrounding streets. */
export function buildPatan() {
  const positions: number[] = [],
    colors: number[] = [],
    details: number[] = [],
    indices: number[] = []
  const lamps: number[] = []
  let seed = 3701
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647

  // The pen is local to a building. UV units are in metres on walls.
  let ox = 0,
    oz = 0,
    cs = 1,
    sn = 0,
    scale = 1
  function place(x: number, z: number, angle: number, s = 1) {
    ox = x
    oz = z
    cs = cos(angle)
    sn = sin(angle)
    scale = s
  }
  function world(x: number, y: number, z: number): Point {
    return [ox + scale * (cs * x + sn * z), scale * y, oz + scale * (cs * z - sn * x)]
  }
  function glow(x: number, y: number, z: number, r: number) {
    lamps.push(...world(x, y, z), r * scale)
  }
  function quad(a: Point, b: Point, c: Point, d: Point, color: number, kind = SOLID, w = 1, h = 1, brightness = 1) {
    const i = positions.length / 3
    for (const p of [a, b, c, d]) {
      positions.push(...world(...p))
      colors.push(
        ((color >> 16) / 255) * brightness,
        (((color >> 8) & 255) / 255) * brightness,
        ((color & 255) / 255) * brightness,
      )
    }
    details.push(0, 0, kind, w, 0, kind, w, h, kind, 0, h, kind)
    indices.push(i, i + 1, i + 2, i, i + 2, i + 3)
  }
  function box(x: number, y: number, z: number, w: number, h: number, d: number, color: number, kind = SOLID) {
    const l = x - w / 2,
      r = x + w / 2,
      f = z + d / 2,
      b = z - d / 2,
      t = y + h
    quad([l, y, f], [r, y, f], [r, t, f], [l, t, f], color, kind, w, h)
    quad([r, y, f], [r, y, b], [r, t, b], [r, t, f], color, kind, d, h, 0.68)
    quad([l, y, b], [l, y, f], [l, t, f], [l, t, b], color, kind, d, h, 0.82)
    quad([l, t, f], [r, t, f], [r, t, b], [l, t, b], color, SOLID, 1, 1, 1.2)
  }
  function ring(x: number, y: number, z: number, r: number, top: number, h: number, color: number, n = 10) {
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * PI) / n,
        b = ((i + 1) * 2 * PI) / n
      quad(
        [x + r * sin(a), y, z + r * cos(a)],
        [x + r * sin(b), y, z + r * cos(b)],
        [x + top * sin(b), y + h, z + top * cos(b)],
        [x + top * sin(a), y + h, z + top * cos(a)],
        color,
      )
    }
  }
  function finial(x: number, y: number, z: number, s: number) {
    let last = 0.24
    for (const [radius, h] of [
      [0.29, 0.08],
      [0.14, 0.1],
      [0.22, 0.17],
      [0.12, 0.14],
      [0.14, 0.09],
      [0.07, 0.18],
      [0.04, 0.24],
      [0, 0.24],
    ]) {
      ring(x, y, z, last * s, radius * s, h * s, gold, 8)
      y += h * s
      last = radius
    }
  }
  function sidePoint(side: number, x: number, y: number, z: number): Point {
    return [
      [x, y, z],
      [z, y, -x],
      [-x, y, -z],
      [-z, y, x],
    ][side] as Point
  }
  // Concave hipped roofs with slightly swept corners, brass ridge caps and projecting eaves.
  function roof(y: number, w: number, d: number, top: number, rise: number, ornate = true) {
    const delta = Math.min(w, d) * 0.5 - top
    for (let side = 0; side < 4; side++) {
      const front = side % 2 === 0
      const edge = (front ? w : d) / 2,
        depth = (front ? d : w) / 2
      function at(t: number, u: number, offset = 0): Point {
        const bend = ornate ? 0.055 * depth * u ** 6 * (1 - t) : 0
        return sidePoint(
          side,
          u * (edge - t * delta),
          y + rise * (0.59 * t + 0.41 * t * t) + bend + offset,
          depth - t * delta,
        )
      }
      const count = ornate ? 10 : 1
      const levels = ornate ? 4 : 1
      for (let j = 0; j < count; j++) {
        const a = (2 * j) / count - 1,
          b = (2 * (j + 1)) / count - 1
        for (let k = 0; k < levels; k++) {
          const t = k / levels,
            next = (k + 1) / levels
          quad(
            at(t, a),
            at(t, b),
            at(next, b),
            at(next, a),
            tile,
            ROOF,
            (2 * (edge - delta * t)) / count,
            rise / levels,
            1.32 - 0.4 * t,
          )
          if (j === 0 && ornate) quad(at(t, -1), at(t, -1, 0.085), at(next, -1, 0.085), at(next, -1), copper)
        }
        const lip = ornate ? -0.049 : 0
        quad(at(0, a, -0.145), at(0, b, -0.145), at(0, b, lip), at(0, a, lip), timber)
        if (ornate) {
          quad(at(0, a, -0.049), at(0, b, -0.049), at(0, b), at(0, a), copper)
          quad(at(0, a, -0.145), at(0, b, -0.145), at(0.88, b, -rise * 0.85), at(0.88, a, -rise * 0.85), night)
          const [x, hy, z] = at(0, a)
          ring(x, hy - 0.28, z, 0.05, 0.012, 0.145, copper, 5)
          if (j === 0) {
            // Stepped brass cap and a hanging bell at each corner.
            ring(x, hy, z, 0.115, 0.086, 0.065, copper, 6)
            finial(x, hy + 0.065, z, 0.36)
            ring(x, hy - 0.48, z, 0.014, 0.014, 0.27, gold, 5)
            ring(x, hy - 0.57, z, 0.087, 0.035, 0.135, gold, 8)
            ring(x, hy - 0.61, z, 0.109, 0.087, 0.04, copper, 8)
            ring(x, hy - 0.71, z, 0.019, 0.019, 0.1, gold, 5)
          }
        }
      }
    }
  }
  function pagoda(x: number, z: number, angle: number, size: number, tiers = 3) {
    place(x, z, angle, size)
    for (let i = 0; i < 5; i++) box(0, 0.29 * i, 0, 9 - 0.74 * i, 0.29, 9 - 0.74 * i, stone)
    let y = 1.45
    for (let i = 0; i < tiers; i++) {
      const span = 5.5 - i * 1.57,
        depth = span / 2,
        h = i === 0 ? 3.25 : 2.06
      box(0, y, 0, span, h, span, brick, MASONRY)
      for (const side of [0, 1, 3]) {
        const p = (u: number, v: number, d = depth + 0.04) => sidePoint(side, u, y + v, d)
        const bays = i === 0 ? 5 : 3
        for (let j = 0; j < bays; j++) {
          const center = ((j + 0.5) / bays - 0.5) * span,
            r = (0.32 * span) / bays
          const bottom = 0.25,
            top = h * 0.7
          quad(
            p(center - r, bottom),
            p(center + r, bottom),
            p(center + r, top),
            p(center - r, top),
            0xff9c3d,
            LATTICE,
            1,
            1,
            0.51 + rand() * 0.54,
          )
          quad(
            p(center - r - 0.085, bottom - 0.1, depth + 0.02),
            p(center + r + 0.085, bottom - 0.1, depth + 0.02),
            p(center + r + 0.085, top + 0.145, depth + 0.02),
            p(center - r - 0.085, top + 0.145, depth + 0.02),
            timber,
          )
          // Carved lintel over the inset wooden grille.
          quad(
            p(center - r - 0.09, top + 0.035),
            p(center + r + 0.09, top + 0.035),
            p(center + r * 0.67, top + 0.15),
            p(center - r * 0.67, top + 0.15),
            copper,
          )
          if (j % 2 === 0) glow(...p(center, h * 0.44, depth + 0.19), 2.06)
        }
        for (let j = 0; j <= bays * 2; j++) {
          const u = span * (j / (bays * 2) - 0.5)
          const spread = u * 0.31
          quad(
            p(u - 0.062, 0.38),
            p(u + 0.062, 0.38),
            p(u + spread + 0.088, h - 0.115, depth + 1),
            p(u + spread - 0.088, h - 0.115, depth + 1),
            timber,
          )
          quad(
            p(u, 0.38),
            p(u, 0.38, depth + 0.16),
            p(u + spread, h - 0.115, depth + 1.13),
            p(u + spread, h - 0.115, depth + 1),
            timber,
          )
          // Bands wrap the timber struts below the eaves.
          for (const t of [0.2, 0.73, 0.79]) {
            const band = (s: number, k: number) =>
              p(u + spread * k + s, 0.38 + (h - 0.495) * k, depth + 0.16 + 0.97 * k)
            quad(band(-0.077, t), band(0.077, t), band(0.077, t + 0.027), band(-0.077, t + 0.027), copper)
          }
          quad(
            p(u + spread - 0.035, h - 0.22, depth + 1),
            p(u + spread + 0.035, h - 0.22, depth + 1),
            p(u + spread + 0.035, h - 0.18, depth + 1),
            p(u + spread - 0.035, h - 0.18, depth + 1),
            gold,
            LIGHT,
          )
        }
      }
      box(0, y + 0.083, 0, span + 0.2, 0.062, span + 0.2, copper)
      box(0, y + 0.15, 0, span + 0.16, 0.088, span + 0.16, timber)
      box(0, y + h - 0.32, 0, span + 0.32, 0.225, span + 0.32, timber)
      box(0, y + h - 0.14, 0, span + 0.61, 0.11, span + 0.61, copper)
      const r = i === tiers - 1 ? 1.86 : 1.51
      roof(y + h, span + 3, span + 3, i === tiers - 1 ? 0.18 : (span - 1.57) / 2 - 0.07, r)
      y += h + r - 0.04
    }
    finial(0, y, 0, 1.25)
    glow(0, y + 0.23, 0, 1.1)
  }
  // A stepped stone gallery with small pavilions around the central shikhara.
  function mandir(x: number, z: number, size: number) {
    place(x, z, -0.27, size)
    for (let i = 0; i < 7; i++) box(0, i * 0.32, 0, 9 - i * 0.41, 0.32, 9 - i * 0.41, stone)
    let y = 2.24
    for (let level = 0; level < 3; level++) {
      const span = 6.4 - level * 1.34
      box(0, y, 0, span * 0.61, 1.8, span * 0.61, 0xbd5936, MASONRY)
      for (const side of [0, 1, 3]) {
        for (let n = 0; n <= 6; n++) {
          const [px, py, pz] = sidePoint(side, span * (n / 6 - 0.5), y, span / 2)
          box(px, py, pz, 0.182, 1.95, 0.182, stone)
          box(px, py + 1.55, pz, 0.34, 0.31, 0.34, copper)
          if (n % 3 === 1) glow(px, py + 0.8, pz, 2.4)
        }
      }
      for (let step = 0; step < 3; step++)
        box(0, y + 1.78 + step * 0.085, 0, span + 0.19 * step, 0.095, span + 0.19 * step, step === 1 ? timber : stone)
      y += 2.03
      for (const sx of [-1, 1])
        for (const sz of [-1, 1]) {
          const px = sx * (span / 2 - 0.08),
            pz = sz * (span / 2 - 0.08)
          ring(px, y, pz, 0.45, 0.32, 0.42, stone, 8)
          ring(px, y + 0.42, pz, 0.38, 0.06, 0.46, stone, 8)
          finial(px, y + 0.86, pz, 0.52)
        }
    }
    let radius = 1.62
    for (let i = 0; i < 15; i++) {
      const r = 1.62 - 0.063 * i - 0.0027 * i * i
      ring(0, y, 0, radius, r, 0.274, stone, 16)
      ring(0, y + 0.274, 0, r + 0.063, r + 0.063, 0.051, i % 3 === 0 ? gold : copper, 16)
      for (let j = 0; j < 12; j++) {
        const a = (j * PI) / 6
        const facet = 0.07 + r * 0.06
        box(r * sin(a), y, r * cos(a), facet, 0.32, facet, stone)
      }
      y += 0.325
      radius = r
    }
    finial(0, y, 0, 1.32)
  }

  // Paving below the roof line becomes visible on the descending part of the flight.
  quad([-60, 0, 23], [60, 0, 23], [60, 0, -93], [-60, 0, -93], 0x583d42)
  // Distant residential blocks. The shader fills each facade with distinct windows.
  for (let row = 0; row < 15; row++) {
    const z = -15 - row * 5
    for (let x = -42 + z * 0.57; x < 42 - z * 0.57;) {
      const w = 2.4 + rand() * 4.2,
        d = 3 + rand() * 2.4,
        height = 3.4 + rand() * 4.9 + row * 0.19
      place(x, z + rand() * 1.7, (rand() - 0.5) * 0.53)
      box(0, 0, 0, w, height, d, rand() < 0.54 ? 0x65506a : 0x825358, HOUSES)
      if (rand() < 0.52) box(0, height, 0, w * 0.57, 0.6 + rand(), d * 0.5, 0x493d58)
      if (row % 2 === 0) {
        box(0, height - 0.19, 0, w + 0.18, 0.16, d + 0.18, night)
        glow(w * 0.3, height + 0.22, 1.8, 1.64)
        if (rand() < 0.61) box(-w * 0.32, height, 1.5, 0.042, 1.62, 0.042, timber)
      }
      if (row < 6 && rand() < 0.54) ring(w * 0.28, height + 0.27, d * 0.23, 0.34, 0.34, 0.74, night, 7)
      x += w + rand() * 0.6
    }
  }
  // Wrap a few streets around the west and east edges of the square.
  for (const sign of [-1, 1]) {
    for (let block = 0; block < 4; block++) {
      for (let row = 0; row < 12; row++) {
        const x = sign * (27 + block * 6.5)
        const z = -12 + row * 4.5
        const h = 4 + 5 * rand() + block * 0.45
        place(x, z, sign * 1.3)
        box(0, 0, 0, 3.5 + rand(), h, 5.1, 0x874859, HOUSES)
        box(0, h, 0, 4.3, 0.22, 5.4, night)
        box(0.4, h + 0.22, 0, 1.5, 0.74 + rand(), 2.4, timber)
      }
    }
  }
  // The palace frontage and adjoining narrow brick houses.
  for (const [x, z, w, h, angle] of [
    [-15, -6, 9, 7, 0.27],
    [8, -7, 13, 6.35, -0.23],
    [20, -9, 9, 7, -0.25],
    [-10, 5, 5, 4, 0.21],
    [6, 4, 6, 3.7, -0.3],
    [-2, 6, 7, 3, 0.16],
    [12, 8, 5, 4.4, -0.26],
  ]) {
    place(x, z, angle)
    box(0, 0, 0, w, h, 4.2, brick, MASONRY)
    for (let l = 1; l <= 2; l++) {
      const y = h - 2.35 * l
      box(0, y, 2.1, w + 0.27, 0.22, 0.46, timber)
      const n = Math.floor(w / 1.18)
      for (let i = 0; i < n; i++) {
        const cx = ((i + 0.5) * w) / n - w / 2
        box(cx, y + 0.21, 2.16, 0.92, 1.7, 0.31, timber)
        quad(
          [cx - 0.35, y + 0.36, 2.33],
          [cx + 0.35, y + 0.36, 2.33],
          [cx + 0.35, y + 1.75, 2.33],
          [cx - 0.35, y + 1.75, 2.33],
          0xffb34a,
          LATTICE,
          1,
          1,
          rand() > 0.65 ? 0.95 : 0.23,
        )
      }
    }
    roof(h, w + 1.4, 5.62, 0.14, 1.52)
    box(0, h + 1.47, 0, w - 3.65, 0.15, 0.32, timber)
  }
  pagoda(-14.6, 2, 0.25, 0.73)
  pagoda(0.57, -0.88, -0.29, 0.924)
  pagoda(14.3, 1.25, -0.4, 1.03)
  pagoda(7.4, -9, 0.26, 0.95, 2)
  pagoda(-20, -10, 0.22, 0.89)
  mandir(-7.1, -4.8, 0.858)

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('paint', new Float32BufferAttribute(colors, 3))
  geometry.setAttribute('detail', new Float32BufferAttribute(details, 3))
  geometry.setIndex(indices)
  return { geometry, lamps }
}
