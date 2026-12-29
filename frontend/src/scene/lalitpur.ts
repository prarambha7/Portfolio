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
import type { SceneSettings } from './controller'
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
    for (let i = 0; i < total.length; i++)
      data[i * 4 + channel] = clamp((total[i] / sum - 0.5) * 1.9 + 0.5, 0, 1) * 255
  }
  const texture = new DataTexture(data, size, size, RGBAFormat)
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.magFilter = LinearFilter
  texture.minFilter = LinearMipmapLinearFilter
  texture.generateMipmaps = true
  texture.needsUpdate = true
  return texture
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
    daylight: { value: 0 },
    moonlight: { value: 0 },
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
      depthTest: true,
    }),
  )
  // Draw the sky last so hidden pixels can skip the cloud and star shaders.
  sky.renderOrder = 1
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
    return sprite
  }
  const lanterns = lights(scene, lamps)
  const movingScene = new Scene()
  const rising = []
  for (let i = 1; i <= 21; i++) {
    rising.push(((i * 17.713) % 56) - 28, (i * 0.618) % 1, 4 - ((i * 7.721) % 34), -(0.9 + ((i * 1.66) % 1.85)))
  }
  // Dust catches the last sunlight between the camera and the nearest roofs.
  for (let i = 1; i <= 87; i++) {
    rising.push(((i * 13.719) % 30) - 15, (i * 0.718) % 1, 7 + ((i * 9.49) % 7), -(0.055 + ((i * 1.66) % 0.16)))
  }
  const flock = pigeons(shared)
  movingScene.add(flock)
  lights(movingScene, rising)
  return { scene, movingScene, camera, shared, bakeLights, flock, lanterns }
}

export function mountLalitpur(
  canvas: OffscreenCanvas | HTMLCanvasElement,
  settings: SceneSettings,
  onCache?: () => void,
) {
  const options = { antialias: true, alpha: false }
  const preferred = canvas.getContext('webgl2', { ...options, failIfMajorPerformanceCaveat: true })
  // The cached city already has multisampling. Avoid a second full-screen
  // multisample resolve on every frame when rendering in software.
  const context = (preferred || canvas.getContext('webgl2', { alpha: false })) as WebGL2RenderingContext | null
  if (!context) return
  let fast = Boolean(preferred)
  const gl = context
  const noise = grain()
  const { scene, movingScene, camera, shared, bakeLights, flock, lanterns } = createCity(
    noise,
    fast && settings.width > 760 ? 1536 : 1024,
  )
  const renderer = new WebGLRenderer({ canvas, context: gl, antialias: fast })

  const still = new Scene()
  let cache: WebGLRenderTarget | undefined
  let cachedPose: number[] | undefined
  let time = 0

  renderer.autoClear = false
  renderer.outputColorSpace = LinearSRGBColorSpace
  bakeLights(renderer)
  let { paused, tour, pointer } = settings
  let start = 0
  let now: number[]
  let destination: number[]
  let lens = 0
  let animation = 0
  let previous = 0
  const sway = [0, 0]
  let quality = 1
  let pending: WebGLSync | null = null
  let slow = 16
  let moving = 0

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

  function viewpoint() {
    if (settings.override) return [...settings.override]
    if (tour && fast) {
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
    const here = pose(VIEWS[settings.from])
    if (!settings.progress) return here
    const next = pose(VIEWS[settings.to])
    return here.map((value, k) => lerp(value, next[k], settings.progress))
  }

  function goal() {
    const target = viewpoint()
    const day = settings.theme === 'day'
    const night = settings.theme === 'night'
    // Sunset follows the original scroll-driven clock. The two fixed palettes
    // keep their light source while the camera travels between buildings.
    if (day) target[6] = 0
    if (night) target[6] = 0.9 + target[6] * 0.1
    return [...target, day ? 1 : 0, night ? 1 : 0]
  }

  // A fixed eye can pan across a wider, cached frustum without re-shading the
  // entire square. The birds and lanterns use the same off-axis projection.
  function showCachedCity(target: WebGLRenderTarget) {
    const phase = (time - start) * 0.24
    const crop = lens * (0.205 + 0.045 * Math.sin(phase * 0.8))
    const x = crop * (0.56 + 0.4 * Math.sin(phase))
    const y = crop * (0.55 - 0.3 * Math.cos(phase * 0.7))
    const span = 1 - crop
    target.texture.repeat.set(span, span)
    target.texture.offset.set(x, y)
    const aspect = camera.aspect
    camera.setViewOffset(aspect, 1, x * aspect, crop - y, span * aspect, span)
    shared.scale.value = canvas.height / span
    renderer.render(still, camera)
  }

  function draw() {
    shared.time.value = time
    shared.walkTime.value = fast ? time : 0
    shared.pointer.value.set(sway[0], -sway[1])
    const pose = now
    const redraw = !cache || !cachedPose || cachedPose.some((v, i) => Math.abs(v - pose[i]) > 0.02)
    renderer.clear()
    if (redraw) {
      if (cache) {
        camera.clearViewOffset()
        shared.scale.value = canvas.height
      }
      // The sideways motion reveals the gaps between the temples and the houses.
      camera.position.set(pose[0], pose[1], pose[2])
      if (fast) {
        camera.position.x += sway[0] * 0.67 + Math.sin(time * 0.24) * 0.4
        camera.position.y += sway[1] * 0.23
      }
      camera.lookAt(pose[3], pose[4] + (fast ? Math.sin(time * 0.31) * 0.095 : 0), pose[5])
      shared.dusk.value = pose[6]
      shared.daylight.value = pose[8]
      shared.moonlight.value = pose[9]
      flock.visible = pose[6] < 0.79
      lanterns.visible = pose[8] < 0.999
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
    if (cache) showCachedCity(cache)
    renderer.render(movingScene, camera)
  }

  function frame(stamp: number) {
    animation = 0
    if (!settings.visible || gl.isContextLost()) return
    if (!paused) animation = requestAnimationFrame(frame)
    const wait = stamp - previous
    // Up to 60 fps during camera moves, 30 fps for ambient motion.
    const active = tour || stamp < moving
    if (!paused && wait < (active ? 15 : 30)) return
    // Let a busy GPU catch up, or the queued frames would freeze the whole page.
    if (pending) {
      if (gl.clientWaitSync(pending, 0, 0) === gl.TIMEOUT_EXPIRED) {
        if (!animation) animation = requestAnimationFrame(frame)
        return
      }
      gl.deleteSync(pending)
    }
    previous = stamp
    const dt = clamp(wait / 1000, 0, 0.16)
    if (!paused) time += dt
    const target = tour && fast ? goal() : destination
    let change = 0
    if (fast) {
      const ease = paused ? 1 : 1 - Math.exp(-5.3 * dt)
      for (let i = 0; i < now.length; i++) {
        const delta = target[i] - now[i]
        change = Math.max(change, Math.abs(delta))
        now[i] += delta * ease
      }
    } else {
      now = target
      lens = lerp(lens, tour ? 1 : 0, paused ? 1 : 1 - Math.exp(-3.2 * dt))
    }
    if (!paused) {
      const follow = 1 - Math.exp(-2.5 * dt)
      sway[0] = lerp(sway[0], pointer[0], follow)
      sway[1] = lerp(sway[1], pointer[1], follow)
    }
    if ((!tour && change > 0.004) || Math.hypot(pointer[0] - sway[0], pointer[1] - sway[1]) > 0.03)
      moving = stamp + 200
    // Resize before drawing. Changing the drawing buffer clears the previous frame.
    if (!paused && fast && wait < 250) {
      // Don't count the deliberate 30 fps cap against the camera's frame budget.
      const sample = active ? wait : Math.max(16, wait - 17)
      slow = lerp(slow, Math.min(100, sample), 0.07)
      if (slow > 32 && quality > 0.71) {
        quality = Math.max(0.7, quality * 0.84)
        slow = 16
        fit()
      } else if (slow > 57 && quality <= 0.71) {
        // Some phones expose hardware WebGL but cannot sustain the full scene.
        fast = false
        destination = goal()
        fit()
      }
    }
    draw()
    pending = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
    gl.flush()
  }

  function fit() {
    const { width, height, dpr } = settings
    const cap = Math.sqrt((fast ? 1.8e6 : 0.85e6) / Math.max(1, width * height))
    const ratio = Math.min(dpr, 2, cap) * quality
    renderer.setDrawingBufferSize(width, height, ratio)
    camera.aspect = width / Math.max(1, height)
    camera.updateProjectionMatrix()
    shared.scale.value = height * renderer.getPixelRatio()
    shared.portrait.value = camera.aspect <= 0.9 ? 1 : 0
    if (!fast) {
      if (!cache) onCache?.()
      cache?.dispose()
      cache = new WebGLRenderTarget(canvas.width, canvas.height, { samples: 2 })
      still.background = cache.texture
      cachedPose = undefined
    }
  }

  function resume() {
    cancelAnimationFrame(animation)
    previous = performance.now()
    if (settings.visible) animation = requestAnimationFrame(frame)
  }

  canvas.addEventListener('webglcontextrestored', () => {
    pending = null
    cachedPose = undefined
    bakeLights(renderer)
    resume()
  })
  fit()
  destination = goal()
  now = [...destination]
  draw()
  resume()

  return (next: SceneSettings) => {
    const resized = next.width !== settings.width || next.height !== settings.height || next.dpr !== settings.dpr
    const changed = next.theme !== settings.theme || next.tour !== tour
    const scrolling = next.from !== settings.from || next.to !== settings.to || next.progress !== settings.progress
    const restart = next.paused !== paused || next.visible !== settings.visible
    const recalculate = changed || resized || scrolling || next.override !== settings.override
    if (next.tour && !tour) start = time
    settings = next
    paused = next.paused
    tour = next.tour
    pointer = next.pointer
    if (resized) fit()
    if (recalculate) destination = goal()
    if (resized) now = [...destination]
    if (changed || scrolling || resized) moving = performance.now() + 320
    if (restart || (paused && !animation)) resume()
  }
}
