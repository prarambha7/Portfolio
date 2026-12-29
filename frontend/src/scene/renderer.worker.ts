import type { SceneMessage } from './controller'
import { mountLalitpur } from './lalitpur'

let update: ReturnType<typeof mountLalitpur> | undefined

self.onmessage = ({ data: { canvas, settings } }: MessageEvent<SceneMessage>) => {
  if (canvas) {
    update = mountLalitpur(canvas, settings, () => self.postMessage('cached'))
    if (!update) {
      self.postMessage('unsupported')
      return
    }
    canvas.addEventListener('webglcontextlost', () => self.postMessage('lost'))
    canvas.addEventListener('webglcontextrestored', () => self.postMessage('ready'))
    self.postMessage('ready')
  } else {
    update?.(settings)
  }
}
