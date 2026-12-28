import {
  AnimationMixer, CanvasTexture, Color, Group, LoopOnce, MathUtils, Mesh, MeshBasicMaterial,
  NearestFilter, OrthographicCamera, Raycaster, Scene, ShaderMaterial, SRGBColorSpace,
  Texture, TextureLoader, Vector2, Vector3, WebGLRenderer,
} from 'three'
import type { BufferGeometry } from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

const { clamp, lerp, smoothstep } = MathUtils

// Same order as the keys in art/computer.py. Blue keys and modifiers have no legend.
const ROWS = [' 1234567890-=<', ' QWERTYUIOP[] ', " ASDFGHJKL;'>", ' ZXCVBNM,./  ', '   _     ']
const KEYS = ROWS.join('')
const BACKSPACE = KEYS.indexOf('<')
const ENTER = KEYS.indexOf('>')
const SPACE = KEYS.indexOf('_')

/**
 * Where the computer is at each stop: rotation, the point to centre (in model
 * space, y up) and how many model units span the slot reserved for it.
 */
interface Pose { turn: number[]; look: number[]; units: number; focus?: string[] }
const HERO: Pose = { turn: [.275, -.49, .018], look: [0, .4, .55], units: 6.56 }
const STACK: Pose[] = [
  { turn: [.2, -.66, 0], look: [.05, 1.2, .75], units: 8.2, focus: ['Front', 'Display'] },
  { turn: [.2, -.96, 0], look: [.55, 1.15, .3], units: 7.5, focus: ['Board', 'Fan'] },
  { turn: [.4, -.78, 0], look: [.75, 1.4, .9], units: 7.5, focus: ['Drive', 'Floppy'] },
]
const WORK: Pose[] = [
  { turn: [.13, -.34, .01], look: [.2, .62, .9], units: 4.75 },
  { turn: [.1, .28, -.01], look: [.2, .64, .9], units: 4.75 },
  { turn: [.13, -.24, .01], look: [.2, .62, .9], units: 4.75 },
]

// Coordinates here are in Blender units. Keep the pixels anchored to the glass
// as it turns, and shade the edges independently of the baked case lighting.
function crt(shots: number) {
  return new ShaderMaterial({
    uniforms: {
      blink: { value: false }, heart: { value: false }, gaze: { value: 0 }, awe: { value: 0 },
      power: { value: 1 }, words: { value: null }, typed: { value: 0 }, dim: { value: 0 }, page: { value: -1 },
      ...(shots && { shots: { value: Array(shots).fill(null) }, ratio: { value: Array(shots).fill(1.565) } }),
    },
    vertexShader: `
      varying vec2 p;
      void main() {
        p = position.xy - vec2(0., .974);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      varying vec2 p;
      uniform bool blink, heart;
      uniform float gaze, awe, power, typed, page, dim;
      uniform sampler2D words;
      ${shots ? `uniform sampler2D shots[${shots}]; uniform float ratio[${shots}];` : ''}

      bool face(vec2 at) {
        vec2 q = floor((at - vec2(gaze, 0.)) * 12. + .5);
        float x = abs(q.x), y = q.y;
        if (heart) return x <= min(7., y + 7.) && y <= min(6., 3. + x) && x + y <= 11.;
        bool eyes = x >= 3. && x <= 4. && y >= (blink ? 3. : 1.) && y <= (blink ? 3. : 5.);
        if (awe > .5) return eyes || (x <= 2. && y <= -3. && y >= -7. && !(x <= 1. && y <= -4. && y >= -6.));
        return eyes || (x <= 3. && y <= -4. && y >= -5.) ||
                       (x >= 4. && x <= 5. && y <= -3. && y >= -4.) ||
                       (x >= 5. && x <= 6. && y <= -1. && y >= -3.);
      }
      float hash(vec2 c) { return fract(sin(dot(c, vec2(12.99, 78.23))) * 43758.55); }

      // A screenshot in a small desktop window.
      vec4 view(sampler2D shot, float ratio, vec2 at) {
        const float width = 2.46;
        float height = width / ratio;
        vec2 uv = vec2(at.x / width + .5, (at.y + .07) / height + .5);
        vec4 color = texture2D(shot, uv);
        float bar = (at.y + .07 - height * .5) / .14;
        if (abs(at.x) > width * .5 || uv.y < 0. || bar > 1.) return vec4(0.);
        if (bar > 0.) {
          vec2 dot = vec2(mod(at.x + 1.18, .11) - .055, (bar - .5) * .14);
          bool button = at.x < -.85 && max(abs(dot.x), abs(dot.y)) < .026;
          return vec4(button ? vec3(.02,.09,.75) : vec3(.86,.9,1.), 1.);
        }
        return vec4(color.rgb, 1.);
      }

      void main() {
        vec2 at = vec2(p.x, p.y / max(power, .012));
        float d = length(p / vec2(1.5, 1.22));
        vec3 blue = mix(vec3(.011,.088,.99), vec3(.001,.012,.33), smoothstep(.35, 1.31, d));
        vec3 rgb = blue;
        float letters = texture2D(words, at / vec2(2.66, 2.13) + .5).r;
        if (typed > .5 && !heart ? letters > .5 : face(at)) rgb = vec3(.96,1.,1.);
        ${shots ? `
        // Pages dissolve into each other in coarse blocks.
        float turn = page + .999 * step(hash(floor(at * 9.)), fract(page)) * step(.0001, fract(page));
        float now = floor(turn + .0005);
        vec4 pages[${shots}];
        ${Array.from({ length: shots }, (_, i) => `pages[${i}] = view(shots[${i}], ratio[${i}], at);`).join('\n')}
        ${Array.from({ length: shots }, (_, i) => `if (now == ${i}.) rgb = mix(blue, pages[${i}].rgb, pages[${i}].a);`).join('\n')}
        ` : ''}
        // Collapse to a bright line when the tube loses power.
        float lit = step(abs(at.y), 1.2);
        rgb = mix(vec3(.004,.006,.02), rgb + (1. - power) * .8, lit * step(.001, power));
        rgb += .054 * smoothstep(.2, 1., p.y) * (1. - smoothstep(-.85,.22,p.x));
        rgb *= .93 + .07 * cos(p.y * 240.);
        gl_FragColor = vec4(mix(rgb, vec3(.035,.10,.72), dim),1.);
        #include <colorspace_fragment>
      }`,
  })
}

/** Moves each key down by its own amount, for a single draw call. */
function pressable(geometry: BufferGeometry, from: string, material: MeshBasicMaterial, press: { value: Float32Array }) {
  geometry.setAttribute('key', geometry.getAttribute(from))
  material.onBeforeCompile = shader => {
    shader.uniforms.press = press
    shader.vertexShader = `attribute vec2 key; uniform float press[${KEYS.length}];\n` + shader.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\ntransformed.y -= press[int(key.x + .5)] * .1;',
    )
  }
}

function typewriter() {
  const canvas = document.createElement('canvas')
  canvas.width = 144
  canvas.height = 116
  const ctx = canvas.getContext('2d')!
  const texture = new CanvasTexture(canvas)
  texture.minFilter = texture.magFilter = NearestFilter
  texture.generateMipmaps = false
  return {
    texture,
    write(text: string) {
      ctx.fillStyle = '#000'
      ctx.fillRect(0, 0, 144, 116)
      ctx.fillStyle = '#fff'
      ctx.font = '26px Plex, monospace'
      const lines = (text + '_').match(/.{1,8}/g)!.slice(-4)
      lines.forEach((line, i) => ctx.fillText(line, 10, 58 + 9 + (i - (lines.length - 1) / 2) * 26))
      texture.needsUpdate = true
    },
  }
}

interface Options {
  root: HTMLElement
  canvas: HTMLCanvasElement
  /** Screenshots for the CRT, one per project stop. Empty without the scroll sequence. */
  shots: string[]
  animated: boolean
  signal: AbortSignal
}

let booted = false

export async function mountComputer({ root, canvas, shots, animated, signal }: Options) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: true })
  if (!gl) throw new Error('WebGL 2 is unavailable')
  const images = new TextureLoader()
  const [{ scene: model, animations }, studio, inside] = await Promise.all([
    new GLTFLoader().loadAsync('/computer/computer.glb'),
    images.loadAsync('/computer/studio.webp'),
    images.loadAsync('/computer/inside.webp'),
    document.fonts.load('26px Plex').catch(() => []),
  ])
  const slot = root.querySelector<HTMLElement>('.computer')!
  const stops = [...root.querySelectorAll<HTMLElement>('[data-stop]')]
  const fades = [...root.querySelectorAll<HTMLElement>('[data-fade]')]
  const poses = animated ? [HERO, ...STACK, ...shots.map((_, i) => WORK[i % WORK.length])] : [HERO]
  const textures: Texture[] = [studio, inside]
  for (const map of textures) {
    map.flipY = false
    map.colorSpace = SRGBColorSpace
    map.anisotropy = 4
  }
  if (signal.aborted) {
    textures.forEach(map => map.dispose())
    return
  }

  const screen = crt(animated ? shots.length : 0)
  const crtState = screen.uniforms
  const words = typewriter()
  textures.push(words.texture)
  crtState.words.value = words.texture
  const press = { value: new Float32Array(KEYS.length) }
  const parts = new Map<string, Mesh>()
  const interior = /^(Chassis|Tube|Board|Fan|Drive|Floppy|Screw\d)$/
  model.traverse(object => {
    const mesh = object as Mesh
    if (!mesh.isMesh) return
    parts.set(mesh.name, mesh)
    if (mesh.name === 'Display') mesh.material = screen
    else {
      const material = mesh.name === 'Legends'
        ? new MeshBasicMaterial({ color: 0x3b3933 })
        : new MeshBasicMaterial({ map: interior.test(mesh.name) ? inside : studio })
      if (mesh.name === 'Keys') pressable(mesh.geometry, 'uv1', material, press)
      if (mesh.name === 'Legends') pressable(mesh.geometry, 'uv', material, press)
      mesh.material = material
    }
    // Animated bounds are cheap to skip with so few draws.
    mesh.frustumCulled = false
  })

  const renderer = new WebGLRenderer({ canvas, context: gl, antialias: true, alpha: true })
  const scene = new Scene()
  const camera = new OrthographicCamera()
  camera.near = .1
  camera.far = 60
  camera.position.z = 30
  const pivot = new Group()
  pivot.rotation.order = 'ZXY'
  pivot.add(model)
  scene.add(pivot)

  const mixer = new AnimationMixer(model)
  const clip = (name: string) => {
    const action = mixer.clipAction(animations.find(a => a.name === name)!)
    action.setLoop(LoopOnce, 1)
    action.clampWhenFinished = true
    action.paused = true
    return action
  }
  const insert = clip('Insert')
  const open = clip('Open').play()

  const options = { signal }
  let onScreen = false
  let animation = 0
  let previous = performance.now()
  let elapsed = 0
  let busy = 0
  let position = -1
  let dragId: number | null = null
  let start = 0
  let last = 0
  let yaw = 0
  let tilt = 0
  let gaze = 0
  let nod = 0
  let target = 0
  let targetNod = 0
  let kick = 0
  let boot = -1
  let text = ''
  let expiry = 0
  let heartUntil = 0
  let quality = 1
  let slow = 0
  const held = new Set<number>()
  const taps = new Map<number, number>()

  /** Continuous position between the stops, from where they sit in the viewport. */
  function track(height: number) {
    if (!animated) return 0
    const middle = height / 2
    const centers = stops.map(stop => {
      const { top, height } = stop.getBoundingClientRect()
      return top + height / 2
    })
    // The first stop always counts as reached at the top of the page.
    centers[0] = Math.max(centers[0], middle - window.scrollY)
    stops.forEach((stop, i) => {
      if (!i) return
      const copy = stop.firstElementChild as HTMLElement
      const away = Math.abs(centers[i] - middle) / height
      copy.style.opacity = String(clamp(1.75 - away * 4.2, 0, 1))
    })
    let i = 0
    while (i < centers.length - 1 && centers[i + 1] <= middle) i++
    const next = centers[i + 1]
    return next === undefined ? i : i + clamp((middle - centers[i]) / (next - centers[i]), 0, 1)
  }

  const offset = new Vector3()
  const white = new Color(1, 1, 1)
  const recede = new Color(.15, .24, .92)

  function draw() {
    const view = canvas.getBoundingClientRect()
    if (!view.width || !view.height) return
    const rect = slot.getBoundingClientRect()
    const step = Math.min(Math.floor(position), poses.length - 1)
    const rest = position - step
    // Hold each pose for a moment around its stop.
    const mix = smoothstep(rest, .2, .84)
    const a = poses[step]
    const b = poses[step + 1] ?? a
    const home = clamp(1 - (step + mix), 0, 1)
    const between = (from: number[], to: number[], i: number) => lerp(from[i], to[i], mix)

    // Everything after the hero shares one fixed place in the window.
    const wide = view.width > 800
    const fixed = wide
      ? { x: view.width * .7, y: view.height * .5, width: Math.min(view.width * .47, view.height * 1.02) }
      : { x: view.width * .5, y: view.height * (view.height < 700 ? .3 : .34), width: Math.min(view.width * .8, view.height * .46) }
    const x = lerp(fixed.x, rect.left - view.left + rect.width / 2, home)
    // Follow the hero up the page, but stop at the fixed place instead of leaving with it.
    const inPage = rect.top - view.top + rect.height / 2
    const atRest = rect.top + rect.height / 2 - root.getBoundingClientRect().top
    const y = lerp(fixed.y, Math.max(inPage, Math.min(atRest, fixed.y)), home)
    const span = lerp(fixed.width / lerp(a.units, b.units, step ? mix : 1), rect.width / HERO.units, home)
    camera.left = -x / span
    camera.right = (view.width - x) / span
    camera.top = y / span
    camera.bottom = (y - view.height) / span
    camera.updateProjectionMatrix()

    const t = elapsed
    pivot.rotation.set(
      between(a.turn, b.turn, 0) + Math.sin(t * .87) * .02 + nod * .05 - kick * .05,
      between(a.turn, b.turn, 1) + yaw * home + tilt * lerp(.16, .11, home),
      between(a.turn, b.turn, 2),
    )
    pivot.scale.setScalar(1 - .055 * Math.min(1, Math.abs(yaw)) * home)
    offset.set(between(a.look, b.look, 0), between(a.look, b.look, 1), between(a.look, b.look, 2))
      .applyEuler(pivot.rotation)
    pivot.position.set(.07 * home - offset.x, Math.sin(t * 1.4) * .052 - offset.y, -offset.z - kick * .1)

    if (animated) {
      const work = STACK.length + 1
      const spread = smoothstep(position, .3, .97) * (1 - smoothstep(position, work - .92, work - .3))
      if (boot < 0) {
        open.time = spread * open.getClip().duration
        mixer.update(0)
      }
      parts.get('Fan')!.rotation.x = t * 9
      crtState.awe.value = spread
      for (const [name, mesh] of parts) {
        let dim = 0
        poses.forEach((pose, i) => {
          if (pose.focus && !pose.focus.includes(name)) dim += Math.max(0, 1 - Math.abs(step + mix - i))
        })
        dim *= .64 * spread
        if (name === 'Display') crtState.dim.value = dim
        else if (name !== 'Legends') (mesh.material as MeshBasicMaterial).color.lerpColors(white, recede, dim)
      }
      let page = -1 + smoothstep(position, work - .42, work - .08)
      for (let i = 1; i < shots.length; i++) page += smoothstep(position, work + i - .68, work + i - .3)
      crtState.page.value = page
      root.classList.toggle('is-open', position > .55 && position < work - .45)
      const leaving = String(clamp(1 - position * 4, 0, 1))
      for (const element of fades) element.style.opacity = leaving
    }
    crtState.blink.value = t % 4.7 > 4.51
    crtState.gaze.value = gaze * .12
    renderer.render(scene, camera)
  }

  /** The start-up sequence: tube off, floppy in, tube on, hello. */
  function runBoot(dt: number) {
    const before = boot
    boot += dt
    const passed = (time: number) => before < time && boot >= time
    if (before === 0) {
      open.stop()
      insert.reset().play()
      insert.paused = true
      words.write('hello')
    }
    insert.time = clamp(boot - .22, 0, insert.getClip().duration)
    mixer.update(0)
    crtState.power.value = boot < 1 ? 1 - smoothstep(boot, 0, .2) : smoothstep(boot, 2.2, 2.42)
    crtState.typed.value = boot > 1 && boot < 3.5 ? 1 : 0
    if (passed(1.86)) kick = 1
    if (passed(2.2)) for (let i = 0; i < KEYS.length; i++) taps.set(i, elapsed + .012 * i)
    if (boot >= 3.5 || position > .15) {
      boot = -1
      insert.stop()
      open.reset().play()
      open.paused = true
      crtState.power.value = 1
      crtState.typed.value = 0
    }
  }

  function step(dt: number) {
    elapsed += dt
    const ease = (rate: number) => 1 - Math.exp(-rate * dt)
    const aim = track(canvas.clientHeight)
    if (position < 0) position = aim
    if (Math.abs(aim - position) > .0005) busy = elapsed + .3
    position += (aim - position) * ease(9)
    tilt += (target - tilt) * ease(5)
    nod += (targetNod - nod) * ease(5)
    gaze += (target - gaze) * ease(10)
    kick *= Math.exp(-7 * dt)
    if (dragId === null) yaw *= Math.exp(-3 * dt)
    for (let i = 0; i < KEYS.length; i++) {
      const since = elapsed - (taps.get(i) ?? Infinity)
      if (since > .16) taps.delete(i)
      const down = held.has(i) || (since >= 0 && since <= .16)
      press.value[i] += (Number(down) - press.value[i]) * ease(down ? 45 : 18)
    }
    if (boot >= 0) runBoot(dt)
    else crtState.typed.value = text ? 1 : 0
    if (text && elapsed > expiry) text = ''
    crtState.heart.value = elapsed < heartUntil
    if (boot >= 0 || held.size || taps.size || text || dragId !== null || Math.abs(yaw) > .01) busy = elapsed + .3
  }

  function frame(now: number) {
    animation = requestAnimationFrame(frame)
    const wait = now - previous
    // Idle bobbing doesn't need every frame.
    if (elapsed > busy && wait < 30) return
    previous = now
    // The first frame can be stamped slightly before `previous`.
    step(clamp(wait / 1000, 0, .08))
    draw()
    // Trade resolution for smoothness when the GPU can't keep up.
    if (elapsed < busy && wait < 250) slow = slow * .94 + wait * .06
    if (slow > 27 && quality > .55 && elapsed > 1) {
      quality *= .8
      slow = 16
      fit()
    }
  }

  function resume() {
    cancelAnimationFrame(animation)
    previous = performance.now()
    if (!onScreen) return
    if (animated && !document.hidden) animation = requestAnimationFrame(frame)
    else still()
  }

  function still() {
    position = track(canvas.clientHeight)
    draw()
  }

  function fit() {
    const { clientWidth: width, clientHeight: height } = canvas
    // Cap the full-window canvas at about three million pixels.
    const cap = Math.sqrt(3e6 / Math.max(1, width * height))
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2, cap) * quality)
    renderer.setSize(width, height, false)
  }

  function resize() {
    fit()
    if (position < 0 || !animated) still()
    else draw()
  }

  const visible = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting
    resume()
  })
  const size = new ResizeObserver(resize)
  visible.observe(canvas)
  size.observe(canvas)
  size.observe(slot)
  document.addEventListener('visibilitychange', resume, options)

  function react() {
    heartUntil = elapsed + 1.5
    crtState.heart.value = true
    if (animated) return
    draw()
    setTimeout(() => {
      if (signal.aborted) return
      crtState.heart.value = false
      draw()
    }, 1500)
  }

  function type(key: number) {
    if (key === ENTER) {
      text = ''
      react()
    } else {
      if (key === BACKSPACE) text = text.slice(0, -1)
      else if (key === SPACE) text += ' '
      else if (KEYS[key] !== ' ') text += KEYS[key].toLowerCase()
      else return
      heartUntil = 0
      text = text.slice(-28)
      expiry = elapsed + 3
      words.write(text)
    }
  }

  function keyFor(event: KeyboardEvent) {
    if (event.key === 'Backspace') return BACKSPACE
    if (event.key === 'Enter') return ENTER
    if (event.key === ' ') return SPACE
    return event.key.length === 1 && !'<>_'.includes(event.key) ? KEYS.indexOf(event.key.toUpperCase()) : -1
  }

  if (animated) {
    // Typing anywhere on the hero types on the model too.
    window.addEventListener('keydown', event => {
      const free = document.activeElement === document.body || document.activeElement === slot
      const key = keyFor(event)
      if (key < 0 || !free || position > .5 || boot >= 0 || event.ctrlKey || event.metaKey || event.altKey) return
      if (!onScreen || (document.activeElement === slot && (key === ENTER || key === SPACE))) return
      // A space scrolls the page as usual, unless it's part of what they're typing.
      if (key === SPACE) {
        if (!text) return
        event.preventDefault()
      }
      held.add(key)
      type(key)
    }, options)
    window.addEventListener('keyup', event => { held.delete(keyFor(event)) }, options)
    window.addEventListener('blur', () => held.clear(), options)
    window.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' || dragId !== null) return
      target = clamp(event.clientX / window.innerWidth * 2.4 - 1.65, -1, 1)
      targetNod = clamp(event.clientY / window.innerHeight * 2 - 1, -1, 1)
    }, { signal, passive: true })
    document.documentElement.addEventListener('pointerleave', () => { target = targetNod = 0 }, options)
  }

  const ray = new Raycaster()
  function keyAt(event: PointerEvent) {
    const view = canvas.getBoundingClientRect()
    ray.setFromCamera(new Vector2(
      (event.clientX - view.left) / view.width * 2 - 1,
      1 - (event.clientY - view.top) / view.height * 2,
    ), camera)
    const keys = parts.get('Keys')!
    const hit = ray.intersectObjects([...parts.values()], false)[0]
    if (!hit?.face || (hit.object !== keys && hit.object.name !== 'Legends')) return -1
    return Math.round((hit.object as Mesh).geometry.getAttribute('key').getX(hit.face.a))
  }

  slot.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return
    dragId = event.pointerId
    slot.setPointerCapture(event.pointerId)
    start = last = event.clientX
    const key = animated && boot < 0 ? keyAt(event) : -1
    if (key >= 0) held.add(key)
  }, options)
  slot.addEventListener('pointermove', event => {
    if (event.pointerId !== dragId) return
    yaw += (event.clientX - last) / slot.clientWidth * Math.PI * 2
    last = event.clientX
    if (!animated) draw()
  }, options)
  slot.addEventListener('pointerup', event => {
    if (event.pointerId !== dragId || Math.abs(event.clientX - start) >= 5 || boot >= 0) return
    const key = animated ? keyAt(event) : -1
    if (key >= 0) {
      taps.set(key, elapsed)
      type(key)
    } else react()
  }, options)
  slot.addEventListener('lostpointercapture', () => {
    dragId = null
    held.clear()
    yaw %= Math.PI * 2
    if (Math.abs(yaw) > Math.PI) yaw -= Math.sign(yaw) * 2 * Math.PI
  }, options)
  slot.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') react()
    else if (event.key === 'ArrowLeft') yaw -= .48
    else if (event.key === 'ArrowRight') yaw += .48
    else if (event.key === 'Home') yaw = 0
    else return
    event.preventDefault()
    if (!animated) draw()
  }, options)

  signal.addEventListener('abort', () => {
    size.disconnect()
    visible.disconnect()
    cancelAnimationFrame(animation)
    mixer.stopAllAction()
    root.classList.remove('is-open')
    for (const element of fades) element.style.opacity = ''
    for (const mesh of parts.values()) {
      mesh.geometry.dispose()
      if (mesh.material !== screen) (mesh.material as MeshBasicMaterial).dispose()
    }
    screen.dispose()
    textures.forEach(map => map.dispose())
    renderer.dispose()
  }, { once: true })

  if (animated) {
    shots.forEach((url, i) => images.load(url, map => {
      if (signal.aborted) return map.dispose()
      map.colorSpace = SRGBColorSpace
      map.anisotropy = 4
      textures.push(map)
      crtState.shots.value[i] = map
      crtState.ratio.value[i] = map.image.width / map.image.height
    }))
  }
  resize()
  if (animated && !booted && position < .1) boot = 0
  booted = true
}
