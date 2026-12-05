import * as THREE from 'three'
import { seeded } from '../../lib/random'

/** Noise halus untuk pori adonan brioche (map + bumpMap), dibuat sekali lalu dipakai ulang. */
let cached: THREE.CanvasTexture | null = null

export function getDoughTexture(size = 512): THREE.CanvasTexture {
  if (cached) return cached
  const rand = seeded(7)
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  const img = ctx.createImageData(size, size)
  const grid = (cells: number) => {
    const g: number[] = []
    for (let i = 0; i < cells * cells; i++) g.push(rand())
    const at = (i: number, j: number) => g[(j % cells) * cells + (i % cells)]
    const s = (t: number) => t * t * (3 - 2 * t)
    return (x: number, y: number) => {
      const gx = (x / size) * cells
      const gy = (y / size) * cells
      const x0 = Math.floor(gx)
      const y0 = Math.floor(gy)
      const fx = s(gx - x0)
      const fy = s(gy - y0)
      const a = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * fx
      const b = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * fx
      return a + (b - a) * fy
    }
  }
  const n1 = grid(8)
  const n2 = grid(32)
  const n3 = grid(128)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const v = 0.45 * n1(x, y) + 0.3 * n2(x, y) + 0.25 * n3(x, y)
      const pore = rand() < 0.01 ? -0.22 : 0
      const c = Math.max(0, Math.min(1, 0.8 + (v - 0.5) * 0.32 + pore))
      const i = (y * size + x) * 4
      img.data[i] = c * 255
      img.data[i + 1] = c * 246
      img.data[i + 2] = c * 236
      img.data[i + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(6, 2)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  cached = tex
  return tex
}
