import { BufferGeometry, Float32BufferAttribute } from 'three'

type Point = [number, number, number]
const { sin, cos, PI } = Math
const timber = 0x653821,
  tile = 0xd17442,
  copper = 0xaf6630,
  brick = 0xc76038
const stone = 0xc2ac91,
  dark = 0x321b15,
  gold = 0xffc563
const SOLID = 0,
  MASONRY = 1,
  ROOF = 2,
  HOUSES = 3,
  LIGHT = 4,
  LATTICE = 5,
  CARVING = 6,
  METAL = 7,
  PAVING = 8,
  ROCK = 9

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
    quad([r, y, b], [l, y, b], [l, t, b], [r, t, b], color, kind, w, h, 0.72)
    quad([l, t, f], [r, t, f], [r, t, b], [l, t, b], color, kind === ROCK ? ROCK : SOLID, w, d, 1.08)
  }
  function ring(
    x: number,
    y: number,
    z: number,
    r: number,
    top: number,
    h: number,
    color: number,
    n = 10,
    kind = SOLID,
  ) {
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * PI) / n,
        b = ((i + 1) * 2 * PI) / n
      quad(
        [x + r * sin(a), y, z + r * cos(a)],
        [x + r * sin(b), y, z + r * cos(b)],
        [x + top * sin(b), y + h, z + top * cos(b)],
        [x + top * sin(a), y + h, z + top * cos(a)],
        color,
        kind,
        (2 * PI * r) / n,
        h,
      )
    }
  }

  // Turn a profile made of radius/height pairs around the vertical axis.
  function turn(x: number, y: number, z: number, s: number, profile: number[], color: number, n = 10, kind = SOLID) {
    for (let i = 2; i < profile.length; i += 2)
      ring(
        x,
        y + profile[i - 1] * s,
        z,
        profile[i - 2] * s,
        profile[i] * s,
        (profile[i + 1] - profile[i - 1]) * s,
        color,
        n,
        kind,
      )
  }
  function finial(x: number, y: number, z: number, s: number, full = false) {
    turn(
      x,
      y,
      z,
      s,
      [
        0.32, 0, 0.34, 0.075, 0.18, 0.14, 0.24, 0.19, 0.11, 0.25, 0.19, 0.32, 0.19, 0.43, 0.11, 0.52, 0.155, 0.54,
        0.088, 0.64, 0.024, 1.06, 0.055, 1.09, 0, 1.26,
      ],
      gold,
      full ? 16 : 7,
      METAL,
    )
    if (!full) return
    for (let k = 0; k < 6; k++) {
      const radius = (0.117 - 0.013 * k) * s
      ring(x, y + (0.63 + k * 0.067) * s, z, radius, radius * 0.89, 0.027 * s, gold, 12, METAL)
    }
    for (let i = 0; i < 4; i++) {
      const a = (i * PI) / 2 + PI / 4
      finial(x + 0.44 * s * sin(a), y - 0.14 * s, z + 0.44 * s * cos(a), s * 0.47)
    }
  }

  function sidePoint(side: number, x: number, y: number, z: number): Point {
    if (side === 0) return [x, y, z]
    if (side === 1) return [z, y, -x]
    if (side === 2) return [-x, y, -z]
    return [-z, y, x]
  }

  // Folded wings and fanned tails on the birds resting on the palace roof.
  function roost(x: number, y: number, z: number, facing: number) {
    const feather = 0x3b3741
    ring(x, y, z, 0.019, 0.021, 0.084, timber, 4)
    turn(x, y + 0.045, z, 1, [0.044, 0, 0.096, 0.065, 0.082, 0.128, 0.051, 0.146], feather, 7)
    turn(x + 0.061 * facing, y + 0.155, z, 1, [0.044, 0, 0.05, 0.072, 0.039, 0.099, 0, 0.116], 0x242533, 6)
    const tail = x - facing * 0.22
    quad(
      [x, y + 0.18, z - 0.062],
      [x, y + 0.18, z + 0.062],
      [tail, y + 0.08, z + 0.041],
      [tail, y + 0.08, z - 0.041],
      feather,
    )
    for (const s of [-1, 1]) {
      quad(
        [x, y + 0.071, z + s * 0.081],
        [x, y + 0.18, z + s * 0.062],
        [tail, y + 0.08, z + s * 0.041],
        [tail, y + 0.062, z + s * 0.041],
        0x242533,
      )
    }
  }

  // The uppermost roof has beaten metal panels. All other tiers have clay tiles.
  function roof(y: number, w: number, d: number, top: number, rise: number, metal = false, ornate = true) {
    const delta = Math.min(w, d) * 0.5 - top
    for (let side = 0; side < 4; side++) {
      const edge = (side % 2 ? d : w) / 2,
        depth = (side % 2 ? w : d) / 2
      const at = (t: number, u: number, off = 0): Point =>
        sidePoint(
          side,
          u * (edge - t * delta),
          y + rise * t * (0.92 + 0.08 * t) + (ornate ? 0.022 * depth * u ** 8 * (1 - t) : 0) + off,
          depth - t * delta,
        )
      const count = ornate ? 12 : 2,
        levels = ornate ? 4 : 1
      for (let j = 0; j < count; j++) {
        const a = (2 * j) / count - 1,
          b = (2 * (j + 1)) / count - 1
        for (let k = 0; k < levels; k++) {
          const t = k / levels,
            v = (k + 1) / levels
          quad(at(t, a), at(t, b), at(v, b), at(v, a), metal ? 0x948d70 : tile, metal ? METAL : ROOF)
          // Anchor tile coordinates to the roof axis, continuous across each hip.
          const uv = (t: number, u: number) => [
            u * (edge - delta * t),
            t * Math.hypot(rise, delta),
            metal ? METAL : ROOF,
          ]
          details.splice(details.length - 12, 12, ...uv(t, a), ...uv(t, b), ...uv(v, b), ...uv(v, a))
          if (j === 0) {
            const cap = metal ? gold : 0xf1ac69
            quad(at(t, a), at(t, a, 0.084), at(v, a, 0.084), at(v, a), cap)
            quad(at(t, a, 0.084), at(t, a + 0.019, 0.043), at(v, a + 0.019, 0.043), at(v, a, 0.084), cap)
          }
        }
        quad(at(0, a, -0.17), at(0, b, -0.17), at(0, b), at(0, a), timber, CARVING, (2 * edge) / count, 0.17)
        if (!ornate) continue
        quad(at(0, a, -0.17), at(0, b, -0.17), at(0.86, b, -rise * 0.84 - 0.17), at(0.86, a, -rise * 0.84 - 0.17), dark)
        quad(at(0, a, 0.002), at(0, b, 0.002), at(0.016, b, 0.016), at(0.016, a, 0.016), metal ? gold : copper)
        const [x, h, z] = at(0, a)
        ring(x, h - 0.304, z, 0.041, 0.016, 0.138, gold, 5)
        if (metal && j > 0) {
          const [px, py, pz] = at(0, a)
          turn(px, py, pz, 1, [0.041, 0, 0.068, 0.057, 0.046, 0.103, 0.015, 0.13, 0, 0.191], gold, 6, METAL)
        }
        if (j === 0) {
          // Curved gilt corner and suspended bell.
          turn(x, h, z, 1, [0.083, 0, 0.106, 0.07, 0.06, 0.095, 0, 0.25], gold, 6, METAL)
          turn(
            x,
            h - 0.56,
            z,
            1,
            [0.014, 0, 0.012, 0.075, 0.073, 0.085, 0.044, 0.16, 0.012, 0.19, 0.009, 0.46],
            gold,
            7,
            METAL,
          )
        }
      }
      if (metal && side === 0 && scale > 0.95) {
        for (const u of [-0.91, -0.76, -0.685, 0.43, 0.74]) {
          roost(...at(0.034, u, 0.013), cos(u * 12) > 0 ? 1 : -1)
        }
      }
      if (metal) {
        for (let j = 1; j < 12; j++) {
          const a = j / 6 - 1
          quad(
            at(0, a - 0.008, 0.007),
            at(0, a + 0.008, 0.007),
            at(1, a + 0.008, 0.01),
            at(1, a - 0.008, 0.01),
            0x4e4737,
          )
        }
      }
    }
  }

  // Projecting timber frames and angled brackets recess the lattice behind the eaves.
  function gallery(y: number, w: number, d: number, h: number, bays: number, brackets: boolean, rich = false) {
    for (const side of [0, 1, 3]) {
      const span = side % 2 ? d : w,
        depth = (side % 2 ? w : d) / 2
      const p = (u: number, v: number, r = 0.04) => sidePoint(side, u, y + v, depth + r)
      const panel = (u: number, v: number, r: number, b: number, l: number, color: number, kind = SOLID, light = 1) => {
        quad(
          p(u - b / 2, v, r),
          p(u + b / 2, v, r),
          p(u + b / 2, v + l, r),
          p(u - b / 2, v + l, r),
          color,
          kind,
          kind === LATTICE ? 1 : b,
          kind === LATTICE ? 1 : l,
          light,
        )
      }
      const n = side % 2 ? Math.max(3, Math.round((bays * d) / w)) : bays
      const slot = span / n
      for (let j = 0; j < n; j++) {
        const u = (j + 0.5) * slot - span / 2
        const b = slot * (brackets ? 0.78 : 0.67)
        const base = brackets ? 0.135 : 0.29,
          top = h - (brackets ? 0.28 : 0.46)
        panel(u, base - 0.06, 0.049, b + 0.22, top - base + 0.15, dark)
        panel(
          u,
          base,
          0.065,
          b,
          top - base,
          0xfca04a,
          LATTICE,
          rand() > 0.43 ? 0.6 + rand() * 0.52 : 0.11 + rand() * 0.18,
        )
        for (const s of [-1, 1]) {
          panel(u + s * (b / 2 + 0.049), base - 0.08, 0.09, 0.092, top - base + 0.18, timber)
          panel(u + s * (b / 2 + 0.04), base - 0.04, 0.095, 0.015, top - base + 0.14, rich ? gold : copper)
        }
        panel(u, top, 0.11, b + 0.28, 0.105, timber, CARVING)
        panel(u, base - 0.08, 0.12, b + 0.24, 0.07, 0x884724)
        quad(
          p(u - b * 0.69, top + 0.1, 0.16),
          p(u + b * 0.69, top + 0.1, 0.16),
          p(u + b * 0.56, top + 0.193, 0.09),
          p(u - b * 0.56, top + 0.193, 0.09),
          timber,
        )
        if (j % 3 === 1) glow(...p(u, base + 0.29, 0.22), 1.75)
      }
      if (!brackets) continue
      panel(0, h - 0.26, 0.15, span + 0.26, 0.19, 0x9c552c, CARVING)
      // Paired timber struts with tapered, banded ends.
      for (let k = 0; k <= n; k++) {
        const u = span * (k / n - 0.5),
          spread = 1.16 * ((2 * k) / n - 1) ** 3
        const beam = (t: number, a: number, r = 0) => p(u + spread * t + a, 0.09 + t * (h - 0.27), 0.11 + 1.21 * t + r)
        quad(beam(0, -0.073), beam(0, 0.073), beam(1, 0.113), beam(1, -0.113), 0x7c3f1f, CARVING, 0.168, h)
        for (const s of [-1, 1]) {
          quad(beam(0, s * 0.073), beam(0, s * 0.073, -0.16), beam(1, s * 0.113, -0.16), beam(1, s * 0.113), dark)
          quad(
            beam(0, s * 0.048, 0.006),
            beam(0, s * 0.058, 0.006),
            beam(1, s * 0.088, 0.006),
            beam(1, s * 0.078, 0.006),
            copper,
          )
        }
        for (const t of [0.15, 0.68, 0.8])
          quad(
            beam(t, -0.1, 0.012),
            beam(t, 0.1, 0.012),
            beam(t + 0.032, 0.104, 0.012),
            beam(t + 0.032, -0.104, 0.012),
            rich ? gold : copper,
          )
      }
      if (rich) {
        // Short ends of the rafters, visible under the outer fascia.
        const count = Math.ceil((span + 2.7) / 0.19)
        for (let k = 0; k < count; k++) {
          const u = ((k + 0.5) / count - 0.5) * (span + 2.7)
          panel(u, h - 0.281, 1.425, 0.084, 0.102, 0xc38d58)
          quad(
            p(u - 0.042, h - 0.281, 1.425),
            p(u + 0.042, h - 0.281, 1.425),
            p(u + 0.042, h - 0.28, 0.2),
            p(u - 0.042, h - 0.28, 0.2),
            0x613820,
          )
        }
      }
    }
  }
  function tower(x: number, z: number, angle: number, size: number, tiers: number, metal: boolean, rich = false) {
    place(x, z, angle, size)
    for (let i = 0; i < 5; i++) box(0, 0.21 * i, 0, 8.97 - i * 0.27, 0.21, 8.97 - i * 0.27, stone, ROCK)
    box(0, 1.05, 0, 7.56, 5.76, 7.56, brick, MASONRY)
    gallery(1.13, 7.56, 7.56, 2.39, 5, false)
    box(0, 3.72, 0, 7.82, 0.14, 7.82, timber, CARVING)
    box(0, 3.88, 0, 7.86, 0.06, 7.86, copper)
    gallery(4.14, 7.56, 7.56, 2.35, 5, false)
    let y = 6.68
    for (let i = 0; i < tiers; i++) {
      const span = 7.56 - 2.44 * i,
        last = i === tiers - 1
      const h = i === 0 ? 1.58 : i === 1 ? 1.43 : 1.22
      const rise = last ? (metal ? 1.04 : 1.62) : 1.72
      box(0, y, 0, span + 0.36, 0.11, span + 0.36, timber)
      box(0, y + 0.11, 0, span + 0.46, 0.089, span + 0.46, rich ? copper : timber, CARVING)
      box(0, y + 0.2, 0, span, h, span, timber)
      gallery(y + 0.2, span, span, h, 7 - i * 2, true, rich)
      y += h + 0.2
      const edge = span + 3.12
      roof(y, edge, edge, last ? 0.36 : (span - 2.44) / 2 - 0.09, rise, last && metal)
      y += rise - 0.04
    }
    box(0, y, 0, 0.82, 0.105, 0.82, copper)
    finial(0, y + 0.1, 0, 1.48, true)
    if (rich) {
      ring(0.68, y - 0.16, -0.14, 0.022, 0.013, 2.32, timber, 6)
      ring(0.68, y + 2.14, -0.14, 0.04, 0, 0.112, gold, 7)
      glow(0, y + 0.48, 0, 0.76)
    }
  }
  function palace(x: number, z: number, w: number, h: number, d: number, angle: number) {
    place(x, z, angle)
    box(0, 0, 0, w, h, d, brick, MASONRY)
    const floors = h > 5.7 ? 3 : 2
    for (let i = 0; i < floors; i++) {
      const y = (i * h) / floors
      box(0, y, 0, w + 0.17, 0.18, d + 0.17, timber, CARVING)
      box(0, y + 0.18, 0, w + 0.23, 0.058, d + 0.23, copper)
      gallery(y + 0.24, w, d, h / floors - 0.24, Math.max(3, Math.floor(w / 1.3)), i === floors - 1)
    }
    roof(h, w + 2.56, d + 2.56, 0.08, 1.66, false, false)
    box(0, h + 1.61, 0, Math.max(0.35, w - d + 0.4), 0.154, 0.26, 0xa95b30)
  }

  // Stepped shikhara, with a crown of smaller pavilions above the open arcades.
  function mandir(x: number, z: number, angle: number, size: number, sides: number) {
    place(x, z, angle, size)
    const square = sides === 4
    function slab(y: number, width: number, h: number, color: number) {
      if (square) box(0, y, 0, width, h, width, color, ROCK)
      else {
        ring(0, y, 0, width / 2, width / 2, h, color, sides, ROCK)
        ring(0, y + h, 0, width / 2, 0, 0.005, color, sides, ROCK)
      }
    }
    for (let i = 0; i < 7; i++) slab(i * 0.225, 9.06 - i * 0.32, 0.225, i % 2 ? 0xbda485 : stone)
    function shrine(x: number, y: number, z: number, s: number) {
      turn(
        x,
        y,
        z,
        s,
        [
          0.47, 0, 0.48, 0.064, 0.29, 0.14, 0.29, 0.47, 0.47, 0.55, 0.47, 0.61, 0.36, 0.65, 0.31, 0.75, 0.19, 0.95,
          0.12, 1, 0.23, 1.06, 0.1, 1.16,
        ],
        stone,
        8,
        ROCK,
      )
      for (const a of [0, PI * 0.5, PI, PI * 1.5]) {
        const px = x + 0.286 * s * cos(a),
          pz = z + 0.286 * s * sin(a)
        ring(px, y + 0.11 * s, pz, s * 0.068, s * 0.054, s * 0.42, 0xe4d0b0, 5, ROCK)
      }
      finial(x, y + s * 1.14, z, s * 0.44)
    }
    let y = 1.575
    for (let level = 0; level < 3; level++) {
      const width = 6.97 - level * 1.34
      const radius = width * (square ? 0.67 : 0.467)
      const h = level === 0 ? 2.08 : 1.73
      slab(y, width * 0.61, h, 0x65453a)
      const bays = square ? 5 - level : 2
      for (let i = 0; i < sides; i++) {
        const a = ((i + 0.5) * 2 * PI) / sides,
          b = ((i + 1.5) * 2 * PI) / sides
        const at = (t: number, v: number, r = radius): Point => [
          r * ((1 - t) * sin(a) + t * sin(b)),
          y + v,
          r * ((1 - t) * cos(a) + t * cos(b)),
        ]
        for (let j = 0; j < bays; j++) {
          const [px, , pz] = at(j / bays, 0)
          turn(
            px,
            y,
            pz,
            1,
            [
              0.172,
              0,
              0.18,
              0.19,
              0.12,
              0.24,
              0.105,
              0.33,
              0.088,
              h - 0.38,
              0.14,
              h - 0.33,
              0.14,
              h - 0.23,
              0.216,
              h - 0.18,
              0.216,
              h,
            ],
            stone,
            8,
            ROCK,
          )
          // Scalloped stone arches with recessed soffits.
          const arch = (k: number, depth = 0) => {
            const t = k / 10
            const v = h - 0.49 + 0.365 * Math.sin(PI * t) ** 0.62 + 0.037 * Math.cos(PI * 8 * t)
            return at((j + t) / bays, v, radius + depth)
          }
          for (let k = 0; k < 10; k++) {
            quad(arch(k), arch(k + 1), at((j + (k + 1) / 10) / bays, h), at((j + k / 10) / bays, h), stone, ROCK)
            quad(arch(k), arch(k + 1), arch(k + 1, -0.18), arch(k, -0.18), 0x8b694f, ROCK)
          }
          if ((j + i) % 2 === 0) {
            const [lx, ly, lz] = at((j + 0.5) / bays, h - 0.76, radius - 0.35)
            ring(lx, ly + 0.145, lz, 0.009, 0.009, 0.626, timber, 4)
            ring(lx, ly + 0.084, lz, 0.115, 0.024, 0.087, copper, 8)
            ring(lx, ly - 0.109, lz, 0.082, 0.088, 0.194, 0xffce85, 8, LIGHT)
            ring(lx, ly - 0.158, lz, 0.044, 0.099, 0.059, copper, 8)
            glow(lx, ly, lz, 2.07)
          }
          if (level < 2) {
            const plinth = at((j + 0.5) / bays, 0, radius + 0.09)
            ring(plinth[0], y + 0.07, plinth[2], 0.05, 0.034, 0.28, stone, 6)
            quad(
              at(j / bays, 0.32),
              at((j + 1) / bays, 0.32),
              at((j + 1) / bays, 0.405),
              at(j / bays, 0.405),
              stone,
              ROCK,
            )
          }
        }
        const [px, , pz] = at(0, 0)
        shrine(px, y + h + 0.4, pz, level === 2 ? 1.41 : 1.07)
        if (level === 2 && square) {
          const [mx, , mz] = at(0.5, 0)
          shrine(mx, y + h + 0.4, mz, 1.29)
        }
      }
      y += h
      for (const [w, t, c] of [
        [0.04, 0.089, stone],
        [0.19, 0.14, 0x957663],
        [0.45, 0.081, stone],
        [0.64, 0.117, 0xe2c7a4],
      ]) {
        slab(y, width + w, t, c)
        y += t
      }
    }
    const radius = square ? 1.64 : 1.91
    const ribs = square ? 20 : 24
    const profile = (t: number) => radius * (1 - 0.18 * t - 0.49 * t * t)
    const height = square ? 4.42 : 3.42
    for (let j = 0; j < 15; j++) {
      const t = j / 15,
        u = (j + 1) / 15
      const wall = (i: number, t: number, relief: number): Point => {
        const a = (PI * i) / ribs,
          r = profile(t) * relief
        return [sin(a) * r, y + height * t, cos(a) * r]
      }
      for (let i = 0; i < ribs * 2; i++) {
        const r0 = i % 2 ? 0.966 : 1.025,
          r1 = i % 2 ? 1.025 : 0.966
        quad(wall(i, t, r0), wall(i + 1, t, r1), wall(i + 1, u, r1), wall(i, u, r0), i % 2 ? stone : 0xdbc2a0, ROCK)
      }
      if (j % 3 === 0 || square)
        ring(0, y + t * height, 0, profile(t) * 1.042, profile(t) * 1.028, 0.047, 0xb39671, ribs, ROCK)
    }
    // The shikhara has raised vertical ribs over the courses of carved stone.
    for (let i = 0; i < 12; i++) {
      const a = (i * PI) / 6
      const rib = (u: number, angle: number, raise: number): Point => {
        const r = profile(u) * 1.021 + raise
        return [r * sin(angle), y + u * height, r * cos(angle)]
      }
      for (let k = 0; k < 12; k++) {
        const lo = k / 12,
          hi = (k + 1) / 12 - 0.001
        for (const s of [-1, 1]) {
          const outer = a + s * 0.062
          quad(rib(lo, a, 0.11), rib(lo, outer, 0), rib(hi, outer, 0), rib(hi, a, 0.11), 0xe3ceb0, ROCK)
        }
      }
    }
    y += height
    turn(
      0,
      y,
      0,
      1,
      [0.57, 0, 0.58, 0.105, 0.78, 0.14, 0.81, 0.27, 0.68, 0.37, 0.39, 0.42, 0.46, 0.49, 0.28, 0.55],
      stone,
      20,
      ROCK,
    )
    finial(0, y + 0.54, 0, 1.28)
  }

  function pillar(x: number, z: number) {
    place(x, z, 0)
    for (let j = 0; j < 4; j++) box(0, 0.19 * j, 0, 2.1 - j * 0.29, 0.19, 2.1 - j * 0.29, stone, ROCK)
    turn(
      0,
      0.76,
      0,
      1,
      [
        0.55, 0, 0.55, 0.28, 0.35, 0.44, 0.28, 0.58, 0.24, 6.9, 0.39, 7.03, 0.41, 7.23, 0.63, 7.44, 0.64, 7.6, 0.45,
        7.8,
      ],
      stone,
      12,
      ROCK,
    )
    // Lotus pedestal and bronze figure beneath a small ceremonial parasol.
    turn(
      0,
      8.56,
      0,
      1,
      [
        0.43, 0, 0.42, 0.12, 0.24, 0.21, 0.32, 0.35, 0.153, 0.39, 0.225, 0.69, 0.114, 0.84, 0.148, 0.96, 0.12, 1.07,
        0.04, 1.19,
      ],
      copper,
      10,
      METAL,
    )
    for (const s of [-1, 1]) ring(0.16 * s, 9.01, 0.14, 0.073, 0.041, 0.296, gold, 7, METAL)
    ring(0, 8.56, -0.27, 0.032, 0.032, 1.58, copper)
    turn(0, 10.1, 0, 1, [0.64, 0, 0.62, 0.08, 0.16, 0.21, 0, 0.39], gold, 10, METAL)
  }

  // The open brick-paved north-south lane between the palace and the temple row.
  quad([-80, 0, 40], [80, 0, 40], [80, 0, -105], [-80, 0, -105], 0xb77552, PAVING, 160, 145)
  for (const x of [-1.48, 1.09]) {
    quad([x, 0.009, 30], [x + 0.14, 0.009, 30], [x + 0.14, 0.009, -40], [x, 0.009, -40], stone, ROCK, 0.14, 70)
  }
  // The palace frontage encloses courtyards to the east of the square.
  tower(6.48, -2, 0.18, 1, 3, true, true)
  palace(6.61, -12.2, 9.92, 6.82, 6.81, PI / 2)
  palace(7.37, 7.49, 7.45, 4.08, 7.43, PI / 2)
  palace(13.82, 9.08, 10.1, 5.81, 6.38, 0.04)
  palace(14.16, -7.27, 10.33, 6.52, 5.85, 0.04)
  palace(20.36, 0.13, 24.8, 6.85, 6.45, PI / 2)
  tower(6.2, -21.08, 0.14, 0.87, 3, true)
  palace(13.89, -20.7, 8.31, 6.2, 7.5, 0)

  mandir(-5.65, -3.46, -0.085, 1.059, 4)
  mandir(-14.83, 6.8, 0.21, 0.857, 8)
  tower(-5.71, -13.2, 0.043, 0.78, 2, false)
  tower(-5.88, -21.53, 0.031, 0.83, 3, false)
  tower(-8.17, 5.05, -0.04, 0.46, 2, false)
  palace(-14.11, -6.81, 17.4, 6.22, 6.62, PI / 2)
  palace(-13.84, -19, 9.22, 5.2, 6.72, 0)
  palace(-2.8, -28.77, 20.5, 6.2, 6.5, 0)
  pillar(-1.82, -10.55)
  pillar(-2.24, 5.26)

  // Distant residential blocks, roof terraces, parapets and water tanks.
  for (let row = 0; row < 11; row++) {
    const z = -34 - row * 5.1
    for (let x = -93; x < 94;) {
      const w = 2.91 + rand() * 4.45,
        d = 3.13 + rand() * 1.87
      const h = 4.3 + rand() * 6.55 + 0.14 * row
      place(x, z + rand() * 1.75, (rand() - 0.5) * 0.47)
      box(0, 0, 0, w, h, d, [0xb87464, 0xd8b69a, 0xc39879, 0xe8d8bf, 0xce8875][Math.floor(rand() * 5)], HOUSES)
      box(0, h, 0, w + 0.23, 0.146, d + 0.23, 0x805b53)
      if (rand() > 0.16) box(0.4, h + 0.14, 0, w * 0.57, 0.81 + rand(), d * 0.58, 0x77595a)
      if (rand() > 0.47) ring(-w * 0.28, h + 0.16, 0.6, 0.43, 0.4, 0.88, 0x442f36, 7)
      if (row < 4 && rand() > 0.45) {
        box(-w * 0.33, h + 0.15, 0.6, 0.036, 2, 0.036, timber)
        box(-w * 0.33, h + 1.85, 0.6, 0.89, 0.025, 0.026, timber)
        for (let level = h - 2.21; level > 2; level -= 2.28) box(0, level, d * 0.5, w + 0.23, 0.097, 0.52, 0x895541)
      }
      x += w + 0.32 * rand()
    }
  }
  for (const sign of [-1, 1])
    for (let block = 0; block < 6; block++)
      for (let row = 0; row < 12; row++) {
        const x = sign * (22 + block * 6.2) + (sign > 0 ? 4 : 0)
        const z = -29 + row * 4.86
        const h = 4 + 6 * rand() + block * 0.41
        place(x, z, sign * 1.42)
        box(0, 0, 0, 3.63 + rand(), h, 5, rand() > 0.5 ? 0xcda488 : 0xb06850, HOUSES)
        box(0, h, 0, 4.41, 0.2, 5.4, dark)
        box(0.4, h + 0.2, 0, 1.58, 0.74 + rand(), 2.4, timber)
        if (block < 3 && rand() < 0.68) roof(h + 0.04, 4.78, 5.75, 0.22, 1.37, false, false)
      }

  // Small groups in the square give a sense of the scale of the steps and columns.
  // Each moving vertex carries its walker's starting Z and a signed stride weight.
  const staticCount = indices.length
  function visitor(x: number, z: number, heading: number, height: number, shirt: number, direction = 0) {
    place(x, z, heading, height / 1.7)
    const skin = rand() < 0.5 ? 0xae6740 : 0xd39064
    const trousers = rand() < 0.6 ? 0x222639 : 0x453936
    const hair = 0x21191c
    const body = details.length
    const skirt = rand() < 0.22
    turn(
      0,
      0,
      0,
      1,
      [
        skirt ? 0.239 : 0.195,
        skirt ? 0.35 : 0.77,
        0.179,
        0.89,
        0.156,
        0.98,
        0.194,
        1.22,
        0.193,
        1.31,
        0.12,
        1.38,
        0.077,
        1.402,
      ],
      shirt,
      7,
    )
    turn(0, 0, 0.012, 1, [0.068, 1.38, 0.066, 1.447, 0.104, 1.492, 0.108, 1.611, 0.085, 1.654], skin, 7)
    turn(0, 0, -0.012, 1, [0.115, 1.553, 0.123, 1.637, 0.082, 1.699, 0, 1.71], hair, 7)
    if (rand() > 0.52) ring(0, 1.23, -0.07, 0.132, 0.108, 0.35, hair, 7)
    if (rand() > 0.61) box(0, 0.955, -0.171, 0.306, 0.344, 0.16, 0x253547)
    // Slightly different forward leans and shoulder angles across the crowd.
    const lean = (rand() * 0.072 + 0.038) * height
    for (let k = body; k < positions.length; k += 3) {
      const dz = (positions[k + 1] - 0.9) * lean
      positions[k] += sn * dz
      positions[k + 2] += cs * dz
    }
    if (direction) mark(body, 0)
    const stance = rand() * 0.27 - 0.135
    for (const s of [-1, 1]) {
      const leg = details.length
      turn(s * 0.092, 0, 0, 1, [0.06, 0.069, 0.079, 0.382, 0.074, 0.481, 0.102, 0.79, 0.091, 0.871], trousers, 6)
      box(s * 0.092, 0.022, 0.042, 0.118, 0.082, 0.257, 0x161521)
      if (direction) mark(leg, s)
      else
        for (let k = leg; k < positions.length; k += 3) {
          const dz = (0.87 - positions[k + 1]) * stance * s
          positions[k] += sn * dz + cs * dz * 0.32
          positions[k + 2] += cs * dz - sn * dz * 0.32
        }
      const arm = details.length
      ring(s * 0.212, 1.014, 0.005, 0.061, 0.076, 0.286, shirt, 6)
      ring(s * 0.212, 1.3, 0.005, 0.076, 0, 0.056, shirt, 6)
      ring(s * 0.208, 0.776, 0.031, 0.041, 0.064, 0.251, shirt, 6)
      ring(s * 0.207, 0.708, 0.056, 0.04, 0.047, 0.095, skin, 5)
      const bend = rand() * 0.79 + 0.16
      for (let k = arm; k < positions.length; k += 3) {
        const elbow = 1.02 * scale - positions[k + 1]
        if (elbow <= 0) continue
        const dx = -s * elbow * bend * 0.38,
          dz = elbow * bend
        positions[k] += cs * dx + sn * dz
        positions[k + 1] += elbow * bend * bend * 0.56
        positions[k + 2] += cs * dz - sn * dx
      }
      if (direction) mark(arm, -s * 0.69)
    }
    const shadow = details.length
    ring(0, 0.022, 0, 0.219, 0, 0.001, 0x67382a, 9)
    if (direction) mark(shadow, 0)
    function mark(start: number, weight: number) {
      for (let k = start; k < details.length; k += 3) {
        details[k] = z
        details[k + 1] = weight
        details[k + 2] = direction > 0 ? 10 : 11
      }
    }
  }
  for (const [z, shirt] of [
    [-21, 0xb8402f],
    [-16, 0xf1bf7d],
    [-14.9, 0x404969],
    [-4.57, 0x43606a],
    [2.33, 0xe3e4d1],
    [8, 0x8a2723],
  ]) {
    visitor(0.045, z, (rand() - 0.5) * 0.48, 1.49 + rand() * 0.22, shirt, 1)
  }
  for (const [z, shirt] of [
    [-19, 0x2f5b6e],
    [-12, 0xb69c6d],
    [-5.74, 0xe0582d],
    [2.97, 0x253551],
    [14, 0xee9c39],
  ]) {
    visitor(0.76, z, PI + (rand() - 0.5) * 0.48, 1.52 + rand() * 0.21, shirt, -1)
  }
  for (const [x, z, angle, shirt] of [
    [-2.04, 2.87, 1, 0x495670],
    [-1.35, 3.02, -2, 0xea6d32],
    [2.61, 5.46, -1.56, 0x88452a],
    [1.95, 5.73, 2.51, 0xf7d785],
    [-1.52, 8.82, 1.2, 0x2a3356],
    [-0.88, 8.44, -0.75, 0xf4c487],
    [-3.74, 7.77, 2.19, 0xdfa54c],
    [-3.77, 7.06, 0.3, 0xd4d1b7],
    [-1.65, -16.22, 0.7, 0x23635e],
    [1.95, -13.32, 2.4, 0xdac496],
    [2.31, -13.89, -0.66, 0xb65235],
  ])
    visitor(x, z, angle, 1.52 + 0.24 * rand(), shirt)

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('paint', new Float32BufferAttribute(colors, 3))
  geometry.setAttribute('detail', new Float32BufferAttribute(details, 3))
  geometry.setIndex(indices)
  return { geometry, lamps, staticCount }
}
