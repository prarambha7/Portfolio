import {
  AdditiveBlending,
  BackSide,
  BufferGeometry,
  DataTexture,
  DoubleSide,
  DepthTexture,
  Matrix4,
  MeshDepthMaterial,
  OrthographicCamera,
  Float32BufferAttribute,
  WebGLRenderTarget,
  Vector2,
  LinearSRGBColorSpace,
  IcosahedronGeometry,
  LinearFilter,
  LinearMipmapLinearFilter,
  MathUtils,
  Mesh,
  PerspectiveCamera,
  Points,
  RepeatWrapping,
  RGBAFormat,
  Scene,
  ShaderMaterial,
  WebGLRenderer,
} from 'three'
import { buildPatan } from './patan'
import { pigeons } from './pigeons'
import * as shaders from './shaders'
import { VIEWS, type View } from './views'

const { clamp, lerp } = MathUtils

/** Tiling fractal noise in two channels. */
function grain() {
  const size = 256
  const data = new Uint8Array(size * size * 4)
  let seed = 11
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (const [channel, start] of [
    [0, 4],
    [1, 16],
  ]) {
    const total = new Float32Array(size * size)
    let sum = 0
    for (let cells = start, weight = 1; cells <= 128; cells *= 2, weight *= 0.55) {
      const values = Float32Array.from({ length: cells * cells }, random)
      sum += weight
      for (let i = 0; i < total.length; i++) {
        const x = ((i % size) / size) * cells,
          y = (Math.floor(i / size) / size) * cells
        const x0 = Math.floor(x),
          y0 = Math.floor(y)
        const fx = (x - x0) ** 2 * (3 - 2 * (x - x0)),
          fy = (y - y0) ** 2 * (3 - 2 * (y - y0))
        const at = (a: number, b: number) => values[(b % cells) * cells + (a % cells)]
        total[i] +=
          weight * lerp(lerp(at(x0, y0), at(x0 + 1, y0), fx), lerp(at(x0, y0 + 1), at(x0 + 1, y0 + 1), fx), fy)
      }
    }
    for (let i = 0; i < total.length; i++) data[i * 4 + channel] = clamp((total[i] / sum - 0.5) * 1.9 + 0.5, 0, 1) * 255
  }
  const texture = new DataTexture(data, size, size, RGBAFormat)
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.magFilter = LinearFilter
  texture.minFilter = LinearMipmapLinearFilter
  texture.generateMipmaps = true
  texture.needsUpdate = true
  return texture
}

export interface Lalitpur {
  /** Look again at the page's `data-view` elements, after a route change. */
  refresh: () => void
  configure: (paused: boolean, tour: boolean) => void
}

// The square is static. Render depth once from the sun and once from high
// above the roofs so the overhangs also shade the galleries in diffuse light.
function lightMap(size: number, x: number, y: number, z: number) {
  const light = new OrthographicCamera(-24, 24, 24, -24, 1, 126)
  light.position.set(x, y + 7, z - 5)
  light.lookAt(0, 7, -5)
  light.updateMatrixWorld()
  const transform = new Matrix4().multiplyMatrices(light.projectionMatrix, light.matrixWorldInverse)
  const depthTexture = new DepthTexture(size, size)
  const target = new WebGLRenderTarget(size, size, { depthTexture })
  return { light, transform, depthTexture, target }
}

function createCity(noise: DataTexture, size: number) {
  const sun = lightMap(size, -4, 14, -58)
  const skyLight = lightMap(size, -7, 60, 4)
  const shared = {
    grain: { value: noise },
    time: { value: 0 },
    dusk: { value: 0 },
    walkTime: { value: 0 },
    scale: { value: 1 },
    pointer: { value: new Vector2() },
    portrait: { value: 0 },
    sunMap: { value: sun.depthTexture },
    sunMatrix: { value: sun.transform },
    ambientMap: { value: skyLight.depthTexture },
    ambientMatrix: { value: skyLight.transform },
  }
  const scene = new Scene()
  const camera = new PerspectiveCamera(42, 1, 0.1, 190)
  const sky = new Mesh(
    new IcosahedronGeometry(1, 3),
    new ShaderMaterial({
      ...shaders.sky,
      uniforms: shared,
      side: BackSide,
      depthWrite: false,
      depthTest: false,
    }),
  )
  sky.renderOrder = -1
  sky.frustumCulled = false
  scene.add(sky)

  const { geometry, lamps, staticCount } = buildPatan()
  const depthScene = new Scene()
  const depthMaterial = new MeshDepthMaterial({ side: DoubleSide })
  depthScene.add(new Mesh(geometry, depthMaterial))
  function bakeLights(renderer: WebGLRenderer) {
    geometry.setDrawRange(0, staticCount)
    for (const { light, target } of [sun, skyLight]) {
      renderer.setRenderTarget(target)
      renderer.clear()
      renderer.render(depthScene, light)
    }
    renderer.setRenderTarget(null)
    geometry.setDrawRange(0, Infinity)
  }
  function disposeLights() {
    depthMaterial.dispose()
    sun.target.dispose()
    skyLight.target.dispose()
  }
  scene.add(
    new Mesh(
      geometry,
      new ShaderMaterial({
        ...shaders.city,
        uniforms: shared,
        side: DoubleSide,
      }),
    ),
  )

  // The architecture and stationary lights can be cached together on slow devices.
  function lights(layer: Scene, points: number[]) {
    const positions = [],
      radii = []
    for (let i = 0; i < points.length; i += 4) {
      positions.push(points[i], points[i + 1], points[i + 2])
      radii.push(points[i + 3])
    }
    const lights = new BufferGeometry()
    lights.setAttribute('position', new Float32BufferAttribute(positions, 3))
    lights.setAttribute('radius', new Float32BufferAttribute(radii, 1))
    const sprite = new Points(
      lights,
      new ShaderMaterial({
        ...shaders.lights,
        uniforms: shared,
        transparent: true,
        blending: AdditiveBlending,
        depthWrite: false,
      }),
    )
    sprite.frustumCulled = false
    layer.add(sprite)
  }
  lights(scene, lamps)
  const movingScene = new Scene()
  const rising = []
  for (let i = 1; i <= 21; i++) {
    rising.push(((i * 17.713) % 56) - 28, (i * 0.618) % 1, 4 - ((i * 7.721) % 34), -(0.9 + ((i * 1.66) % 1.85)))
  }
  // Dust catches the last sunlight between the camera and the nearest roofs.
  for (let i = 1; i <= 87; i++) {
    rising.push(((i * 13.719) % 30) - 15, (i * 0.718) % 1, 7 + ((i * 9.49) % 7), -(0.055 + ((i * 1.66) % 0.16)))
  }
  movingScene.add(pigeons(shared))
  lights(movingScene, rising)
  return { scene, movingScene, camera, shared, bakeLights, disposeLights }
}

export function mountLalitpur(canvas: HTMLCanvasElement, signal: AbortSignal): Lalitpur {
  const fast = canvas.getContext('webgl2', { antialias: true, alpha: false, failIfMajorPerformanceCaveat: true })
  const context = fast || canvas.getContext('webgl2', { antialias: true, alpha: false })
  if (!context) throw new Error('WebGL 2 is unavailable')
  const gl = context
  const noise = grain()
  const { scene, movingScene, camera, shared, bakeLights, disposeLights } = createCity(
    noise,
    fast && canvas.clientWidth > 760 ? 1536 : 1024,
  )
  const renderer = new WebGLRenderer({ canvas, context: gl, antialias: true })
  const layers = [scene, movingScene]
  const still = new Scene()
  let cache: WebGLRenderTarget | undefined
  let cachedPose: number[] | undefined
  let time = 0
  let stops: { element: HTMLElement; view: View }[] = []
  renderer.autoClear = false
  renderer.outputColorSpace = LinearSRGBColorSpace
  bakeLights(renderer)
  let paused = false
  let tour = false
  let start = 0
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

  /** Position, target, dusk and field of view as plain numbers, so they can be blended. */
  function pose(view: View) {
    const portrait = camera.aspect <= 0.9
    // Keep the spire to the right of the title as the screen widens.
    if (view === VIEWS.sunset && !portrait) {
      const [x, y, z] = view.from
      const { aspect } = camera
      const yaw = Math.atan2(x - view.look[0], z - view.look[2]) + clamp((aspect - 1.6) * 0.15, -0.09, 0.1)
      const fov = (view.wide ?? 42) + clamp((1.45 - aspect) * 17, 0, 9)
      return [x, y, z, x - 22 * Math.sin(yaw), view.look[1], z - 22 * Math.cos(yaw), view.dusk, fov]
    }
    const look = (portrait && view.portrait) || view.look
    return [...view.from, ...look, view.dusk, portrait ? (view.tall ?? 50) : (view.wide ?? 42)]
  }

  function goal() {
    if (override) return override
    if (tour) {
      const phase = (time - start) * 0.14
      const portrait = camera.aspect <= 0.9
      return [
        -6 * Math.sin(phase),
        12.6 - 2.4 * Math.cos(phase * 2),
        24 + 6 * Math.cos(phase),
        1.4 * Math.sin(phase),
        8.7 + 1.2 * Math.cos(phase),
        -4,
        0.5 - 0.5 * Math.cos(phase),
        portrait ? 61 : 46,
      ]
    }
    if (!stops.length) return pose(VIEWS.sunset)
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

  function draw() {
    if (!now) return
    shared.time.value = time
    shared.walkTime.value = fast ? time : 0
    shared.pointer.value.set(sway[0], -sway[1])
    const pose = now
    const redraw = !cache || !cachedPose || cachedPose.some((v, i) => Math.abs(v - pose[i]) > 0.02)
    renderer.clear()
    if (redraw) {
      // The sideways motion reveals the gaps between the temples and the houses.
      camera.position.set(pose[0], pose[1], pose[2])
      if (fast) {
        camera.position.x += sway[0] * 0.67 + Math.sin(time * 0.24) * 0.4
        camera.position.y += sway[1] * 0.23
      }
      camera.lookAt(pose[3], pose[4] + (fast ? Math.sin(time * 0.31) * 0.095 : 0), pose[5])
      shared.dusk.value = pose[6]
      if (Math.abs(camera.fov - pose[7]) > 0.001) {
        camera.fov = pose[7]
        camera.updateProjectionMatrix()
      }
      if (cache) {
        renderer.setRenderTarget(cache)
        renderer.clear()
      }
      renderer.render(scene, camera)
      if (cache) {
        renderer.setRenderTarget(null)
        cachedPose = pose
      }
    }
    if (cache) renderer.render(still, camera)
    renderer.render(movingScene, camera)
  }

  function frame(stamp: number) {
    if (!paused) animation = requestAnimationFrame(frame)
    const wait = stamp - previous
    // Drifting lanterns don't need every frame; moving the camera does.
    if (!paused && stamp > moving && wait < 30) return
    // Let a busy GPU catch up, or the queued frames would freeze the whole page.
    while (pending.length && gl.clientWaitSync(pending[0], 0, 0) !== gl.TIMEOUT_EXPIRED) gl.deleteSync(pending.shift()!)
    if (!paused && pending.length > 0) return
    previous = stamp
    const dt = clamp(wait / 1000, 0, 0.16)
    if (!paused) time += dt
    const target = goal()
    now ??= [...target]
    let change = 0
    const ease = paused || !fast ? 1 : 1 - Math.exp(-5.3 * dt)
    now = now.map((value, i) => {
      change = Math.max(change, Math.abs(target[i] - value))
      return value + (target[i] - value) * ease
    })
    if (!paused) sway = sway.map((value, i) => value + (pointer[i] - value) * (1 - Math.exp(-2.5 * dt)))
    if ((!tour && change > 0.004) || Math.hypot(pointer[0] - sway[0], pointer[1] - sway[1]) > 0.03) moving = stamp + 200
    // Resize before drawing. Changing the drawing buffer clears the previous frame.
    if (!paused && (stamp < moving || wait > 65)) slow = slow * 0.92 + Math.min(100, wait) * 0.08
    if (slow > 42 && quality > (fast ? 0.7 : 0.9)) {
      quality *= 0.84
      slow = 16
      fit()
    }
    draw()
    const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
    if (fence) pending.push(fence)
    gl.flush()
  }

  function fit() {
    const { clientWidth: width, clientHeight: height } = canvas
    const cap = Math.sqrt((fast ? 2.1e6 : 1.15e6) / Math.max(1, width * height))
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2, cap) * quality)
    renderer.setSize(width, height, false)
    camera.aspect = width / Math.max(1, height)
    camera.updateProjectionMatrix()
    shared.scale.value = height * renderer.getPixelRatio()
    shared.portrait.value = camera.aspect <= 0.9 ? 1 : 0
    if (!fast) {
      cache?.dispose()
      cache = new WebGLRenderTarget(canvas.width, canvas.height, { samples: 2 })
      still.background = cache.texture
      cachedPose = undefined
    }
  }

  function resume() {
    cancelAnimationFrame(animation)
    previous = performance.now()
    if (!document.hidden) animation = requestAnimationFrame(frame)
  }

  function configure(value: boolean, panorama: boolean) {
    if (panorama && !tour) start = time
    tour = panorama
    paused = value
    resume()
  }

  function refresh() {
    stops = [...document.querySelectorAll<HTMLElement>('[data-view]')].map((element) => ({
      element,
      view: VIEWS[element.dataset.view!],
    }))
    if (paused) resume()
    moving = performance.now() + 400
  }

  let width = canvas.clientWidth,
    height = canvas.clientHeight
  const size = new ResizeObserver(() => {
    if (width === canvas.clientWidth && height === canvas.clientHeight) return
    width = canvas.clientWidth
    height = canvas.clientHeight
    fit()
    now = goal()
    draw()
  })
  size.observe(canvas)
  canvas.addEventListener(
    'webglcontextrestored',
    () => {
      cachedPose = undefined
      bakeLights(renderer)
      resume()
    },
    { signal },
  )
  document.addEventListener('visibilitychange', resume, { signal })
  window.addEventListener(
    'scroll',
    () => {
      if (paused) resume()
    },
    { signal, passive: true },
  )
  window.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType !== 'mouse' || paused) return
      pointer[0] = (event.clientX / window.innerWidth) * 2 - 1
      pointer[1] = (event.clientY / window.innerHeight) * 2 - 1
    },
    { signal, passive: true },
  )

  signal.addEventListener(
    'abort',
    () => {
      cancelAnimationFrame(animation)
      size.disconnect()
      for (const fence of pending) gl.deleteSync(fence)
      for (const layer of layers)
        layer.traverse((object) => {
          if (object instanceof Mesh || object instanceof Points) {
            object.geometry.dispose()
            ;(object.material as ShaderMaterial).dispose()
          }
        })
      cache?.dispose()
      disposeLights()
      noise.dispose()
      renderer.dispose()
    },
    { once: true },
  )

  if (import.meta.env.DEV) {
    // Try a view from the console: lalitpur([x, y, z, lookX, lookY, lookZ, dusk, fov])
    Object.assign(window, {
      lalitpur: (view: number[] | null) => {
        override = view
        now = view && [...view]
      },
    })
  }
  refresh()
  fit()
  now = goal()
  draw()
  resume()
  return { refresh, configure }
}
