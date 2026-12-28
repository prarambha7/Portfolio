import {
  BufferAttribute, BufferGeometry, CanvasTexture, Color, DataTexture, DoubleSide, LinearFilter, LinearMipmapLinearFilter, MathUtils,
  Mesh, PerspectiveCamera, PlaneGeometry, Points, RedFormat, RepeatWrapping, RGBAFormat, Scene, ShaderMaterial,
  IcosahedronGeometry, TextureLoader, Vector3, Vector4, WebGLRenderer,
} from 'three'
import type { Texture } from 'three'
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js'
import decoderJs from 'three/examples/jsm/libs/draco/gltf/draco_wasm_wrapper.js?url'
import decoderWasm from 'three/examples/jsm/libs/draco/gltf/draco_decoder.wasm?url'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import * as shaders from './shaders'
import { FLAGS, VIEWS, type View } from './views'

const { clamp, degToRad, lerp } = MathUtils

/** Compass bearing and height above the horizon, matching art/khumbu/terrain.py. */
function direction(azimuth: number, elevation: number) {
  const a = degToRad(azimuth), e = degToRad(elevation)
  return new Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e))
}
const MOON = direction(196, 34)
const SUN = direction(118, 10)
const BOUNDS = new Vector4(-13.7507, 14.7981, -11.2168, 14.6967)

/** Tiling fractal noise in two channels. */
function grain() {
  const size = 256
  const data = new Uint8Array(size * size * 4)
  let seed = 11
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  for (const [channel, start] of [[0, 4], [1, 16]]) {
    const total = new Float32Array(size * size)
    let sum = 0
    for (let cells = start, weight = 1; cells <= 128; cells *= 2, weight *= .55) {
      const values = Float32Array.from({ length: cells * cells }, random)
      sum += weight
      for (let i = 0; i < total.length; i++) {
        const x = (i % size) / size * cells, y = Math.floor(i / size) / size * cells
        const x0 = Math.floor(x), y0 = Math.floor(y)
        const fx = (x - x0) ** 2 * (3 - 2 * (x - x0)), fy = (y - y0) ** 2 * (3 - 2 * (y - y0))
        const at = (a: number, b: number) => values[(b % cells) * cells + a % cells]
        total[i] += weight * lerp(lerp(at(x0, y0), at(x0 + 1, y0), fx), lerp(at(x0, y0 + 1), at(x0 + 1, y0 + 1), fx), fy)
      }
    }
    for (let i = 0; i < total.length; i++) data[i * 4 + channel] = clamp((total[i] / sum - .5) * 1.9 + .5, 0, 1) * 255
  }
  const texture = new DataTexture(data, size, size, RGBAFormat)
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.magFilter = LinearFilter
  texture.minFilter = LinearMipmapLinearFilter
  texture.generateMipmaps = true
  texture.needsUpdate = true
  return texture
}

export interface Khumbu {
  /** Look again at the page's `data-view` elements, after a route change. */
  refresh: () => void
}

export async function mountKhumbu(canvas: HTMLCanvasElement, signal: AbortSignal): Promise<Khumbu | undefined> {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' })!
  if (!gl) throw new Error('WebGL 2 is unavailable')
  const textures: Texture[] = []
  const images = new TextureLoader()
  const map = async (name: string) => {
    const texture = await images.loadAsync(`/khumbu/${name}.webp`)
    texture.format = RedFormat
    texture.anisotropy = 4
    textures.push(texture)
    return texture
  }
  const draco = new DRACOLoader()
  // Vite's dev server can't find Three's built-in decoder path, so name the files.
  draco.setDecoderPath({ js: decoderJs, wasm: decoderWasm })
  const loader = new GLTFLoader().setDRACOLoader(draco)
  const [model, cloth, moonMap, sunMap, skyMap, snowMap] = await Promise.all([
    loader.loadAsync('/khumbu/terrain.glb'), loader.loadAsync('/khumbu/flags.glb'),
    map('moon'), map('sun'), map('sky'), map('snow'),
    document.fonts.ready,
  ])
  draco.dispose()
  if (signal.aborted) return void textures.forEach(texture => texture.dispose())

  const noise = grain()
  textures.push(noise)
  const shared = {
    dawn: { value: 0 }, time: { value: 0 }, grain: { value: noise },
    moonDir: { value: MOON }, sunDir: { value: SUN },
  }
  const scene = new Scene()
  scene.background = new Color(0x050a18)
  const camera = new PerspectiveCamera(40, 1, .02, 90)
  const add = (object: Mesh | Points, order: number) => {
    object.frustumCulled = false
    object.renderOrder = order
    scene.add(object)
    return object
  }

  add(new Mesh(new IcosahedronGeometry(1, 3), new ShaderMaterial({
    ...shaders.sky, uniforms: shared, depthWrite: false, depthTest: false, side: 1,
  })), -3)

  const words = document.createElement('canvas')
  const wordMap = new CanvasTexture(words)
  wordMap.generateMipmaps = false
  wordMap.minFilter = LinearFilter
  textures.push(wordMap)
  const titleState = { map: { value: wordMap }, rect: { value: new Vector4() }, opacity: { value: 1 } }
  const title = add(new Mesh(new PlaneGeometry(1, 1), new ShaderMaterial({
    ...shaders.title, uniforms: titleState, transparent: true, depthTest: false, depthWrite: false,
  })), -2)

  model.scene.traverse(object => {
    if (object instanceof Mesh) {
      add(new Mesh(object.geometry, new ShaderMaterial({
        ...shaders.terrain,
        uniforms: {
          ...shared, bounds: { value: BOUNDS },
          moonMap: { value: moonMap }, sunMap: { value: sunMap }, skyMap: { value: skyMap }, snowMap: { value: snowMap },
        },
      })), 0).applyMatrix4(object.matrixWorld)
    }
  })

  const string = cloth.scene.getObjectByName('Flags') as Mesh
  for (const [from, to] of FLAGS) {
    const a = new Vector3(...from), along = new Vector3(...to).sub(a)
    const length = along.length()
    const flags = add(new Mesh(string.geometry, new ShaderMaterial({ ...shaders.flags, uniforms: shared, side: DoubleSide })), 2)
    // Shear rather than rotate, so the flags still hang straight down on a slope.
    flags.matrixAutoUpdate = false
    flags.matrix.makeBasis(
      along, new Vector3(0, length, 0), new Vector3(-along.z, 0, along.x).setLength(length),
    ).setPosition(a)
  }

  const plane = new PlaneGeometry(90, 90, 200, 200).rotateX(-Math.PI / 2)
  add(new Mesh(plane, new ShaderMaterial({ ...shaders.clouds, uniforms: shared })), 1)

  const flakes = new BufferGeometry()
  flakes.setAttribute('position', new BufferAttribute(Float32Array.from({ length: 420 * 3 }, Math.random), 3))
  const flakeState = { ...shared, scale: { value: 1 } }
  add(new Points(flakes, new ShaderMaterial({
    ...shaders.snowfall, uniforms: flakeState, transparent: true, depthWrite: false, depthTest: false,
  })), 3)

  const renderer = new WebGLRenderer({ canvas, context: gl, antialias: true })
  let stops: { element: HTMLElement; view: View }[] = []
  let heading: HTMLElement | null = null
  let now: number[] | null = null
  let animation = 0
  let previous = 0
  let sway = [0, 0]
  const pointer = [0, 0]
  let quality = 1
  const pending: WebGLSync[] = []
  let slow = 16
  let moving = 0
  let override: number[] | null = null

  /** Position, target, dawn and field of view as plain numbers, so they can be blended. */
  function pose(view: View) {
    const portrait = canvas.clientWidth < canvas.clientHeight * .9
    const look = (portrait && view.portrait) || view.look
    return [...view.from, ...look, view.dawn, portrait ? view.tall ?? 50 : view.wide ?? 40]
  }

  function goal() {
    if (override) return override
    if (!stops.length) return pose(VIEWS.night)
    const middle = canvas.clientHeight / 2
    const centers = stops.map(({ element }) => {
      const box = element.getBoundingClientRect()
      return box.top + box.height / 2
    })
    centers[0] = Math.max(centers[0], middle - window.scrollY)
    let i = 0
    while (i < centers.length - 1 && centers[i + 1] <= middle) i++
    const here = pose(stops[i].view)
    if (i === stops.length - 1 || centers[i] > middle) return here
    const next = pose(stops[i + 1].view)
    const t = clamp((middle - centers[i]) / (centers[i + 1] - centers[i]), 0, 1)
    return here.map((value, k) => lerp(value, next[k], t))
  }

  function drawTitle() {
    title.visible = Boolean(heading)
    if (!heading) return
    const ratio = renderer.getPixelRatio()
    const box = heading.getBoundingClientRect()
    const style = getComputedStyle(heading)
    const pad = Math.ceil(parseFloat(style.fontSize) * .25)
    words.width = Math.ceil((box.width + pad * 2) * ratio)
    words.height = Math.ceil((box.height + pad * 2) * ratio)
    const ctx = words.getContext('2d')!
    ctx.scale(ratio, ratio)
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
    ctx.fontStretch = 'expanded'
    ctx.letterSpacing = style.letterSpacing
    ctx.textBaseline = 'alphabetic'
    ctx.fillStyle = '#fff'
    for (const line of heading.querySelectorAll<HTMLElement>('[data-line]')) {
      const at = line.getBoundingClientRect()
      const size = ctx.measureText(line.textContent!)
      const ascent = size.fontBoundingBoxAscent, descent = size.fontBoundingBoxDescent
      ctx.fillText(line.textContent!, at.left - box.left + pad, at.top - box.top + pad + (at.height - ascent - descent) / 2 + ascent)
    }
    wordMap.dispose()
    wordMap.needsUpdate = true
    titleState.rect.value.w = pad
  }

  function draw() {
    if (!now) return
    const { clientWidth: width, clientHeight: height } = canvas
    camera.position.set(now[0], now[1], now[2])
    camera.lookAt(now[3], now[4], now[5])
    camera.rotateY(-sway[0] * .022)
    camera.rotateX(-sway[1] * .012)
    shared.dawn.value = now[6]
    if (Math.abs(camera.fov - now[7]) > .001) {
      camera.fov = now[7]
      camera.updateProjectionMatrix()
    }
    if (heading) {
      const box = heading.getBoundingClientRect()
      const pad = Math.ceil(parseFloat(getComputedStyle(heading).fontSize) * .25)
      title.visible = box.bottom > -pad && box.top < height
      titleState.rect.value.set(
        (box.left - pad) / width * 2 - 1, 1 - (box.bottom + pad) / height * 2,
        (box.right + pad) / width * 2 - 1, 1 - (box.top - pad) / height * 2,
      )
    }
    renderer.render(scene, camera)
  }

  function frame(stamp: number) {
    animation = requestAnimationFrame(frame)
    const wait = stamp - previous
    // Drifting clouds don't need every frame; moving the camera does.
    if (stamp > moving && wait < 30) return
    // Let a busy GPU catch up, or the queued frames would freeze the whole page.
    while (pending.length && gl.clientWaitSync(pending[0], 0, 0) !== gl.TIMEOUT_EXPIRED) gl.deleteSync(pending.shift()!)
    if (pending.length > 1) return
    previous = stamp
    const dt = clamp(wait / 1000, 0, .08)
    shared.time.value += dt
    const target = goal()
    now ??= [...target]
    let change = 0
    const ease = 1 - Math.exp(-4.2 * dt)
    now = now.map((value, i) => {
      change = Math.max(change, Math.abs(target[i] - value))
      return value + (target[i] - value) * ease
    })
    sway = sway.map((value, i) => value + (pointer[i] - value) * (1 - Math.exp(-2.5 * dt)))
    if (change > .004 || Math.hypot(pointer[0] - sway[0], pointer[1] - sway[1]) > .03) moving = stamp + 200
    draw()
    const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
    if (fence) pending.push(fence)
    gl.flush()
    // Trade resolution for smoothness when the GPU can't keep up.
    if (stamp < moving && wait < 250) slow = slow * .95 + wait * .05
    if (slow > 25 && quality > .5) {
      quality *= .82
      slow = 16
      fit()
    }
  }

  function fit() {
    const { clientWidth: width, clientHeight: height } = canvas
    const cap = Math.sqrt(2.4e6 / Math.max(1, width * height))
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2, cap) * quality)
    renderer.setSize(width, height, false)
    camera.aspect = width / Math.max(1, height)
    camera.updateProjectionMatrix()
    flakeState.scale.value = height * renderer.getPixelRatio()
    drawTitle()
  }

  function resume() {
    cancelAnimationFrame(animation)
    previous = performance.now()
    if (!document.hidden) animation = requestAnimationFrame(frame)
  }

  function refresh() {
    stops = [...document.querySelectorAll<HTMLElement>('[data-view]')]
      .map(element => ({ element, view: VIEWS[element.dataset.view!] }))
    heading = document.querySelector<HTMLElement>('[data-sky-title]')
    drawTitle()
    moving = performance.now() + 400
  }

  const size = new ResizeObserver(() => { fit(); draw() })
  size.observe(canvas)
  document.addEventListener('visibilitychange', resume, { signal })
  window.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return
    pointer[0] = event.clientX / window.innerWidth * 2 - 1
    pointer[1] = event.clientY / window.innerHeight * 2 - 1
  }, { signal, passive: true })

  signal.addEventListener('abort', () => {
    cancelAnimationFrame(animation)
    size.disconnect()
    scene.traverse(object => {
      if (object instanceof Mesh || object instanceof Points) {
        object.geometry.dispose();
        (object.material as ShaderMaterial).dispose()
      }
    })
    textures.forEach(texture => texture.dispose())
    renderer.dispose()
  }, { once: true })

  if (import.meta.env.DEV) {
    // Try a view from the console: khumbu([x, y, z, lookX, lookY, lookZ, dawn, fov])
    Object.assign(window, { khumbu: (view: number[] | null) => { override = view; now = view && [...view] } })
  }
  refresh()
  fit()
  now = goal()
  draw()
  resume()
  return { refresh }
}
