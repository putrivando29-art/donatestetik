import * as THREE from 'three'
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js'
import type { FlavorId } from '../../lib/flavors'
import { seeded } from '../../lib/random'

/**
 * Semua bagian donat (adonan, glasir, topping) memakai satu fungsi permukaan
 * agar glasir menempel tepat di atas adonan.
 *   u   : sudut keliling cincin (0..2PI)
 *   phi : sudut keliling tabung, 0 = puncak, +PI/2 = sisi luar, -PI/2 = sisi lubang
 *   off : jarak keluar dari permukaan adonan
 */
export const RING = 1
export const TUBE = 0.46
export const SQUASH = 0.8
const TAU = Math.PI * 2

const tubeRadius = (u: number) => TUBE * (1 + 0.028 * Math.sin(3 * u + 1.1) + 0.016 * Math.sin(7 * u + 0.4))

export function surfacePoint(u: number, phi: number, off: number, target: THREE.Vector3) {
  const r = tubeRadius(u) + off
  const radial = RING + r * Math.sin(phi)
  return target.set(radial * Math.cos(u), r * Math.cos(phi) * SQUASH, radial * Math.sin(u))
}

export function surfaceNormal(u: number, phi: number, target: THREE.Vector3) {
  // normal elips-tabung: komponen y dibagi SQUASH
  return target
    .set(Math.sin(phi) * Math.cos(u), Math.cos(phi) / SQUASH, Math.sin(phi) * Math.sin(u))
    .normalize()
}

/** Rata-ratakan normal di jahitan u=0 / u=1 agar tidak ada garis terang. */
function stitchSeam(geo: THREE.BufferGeometry, slices: number, stacks: number) {
  const n = geo.attributes.normal as THREE.BufferAttribute
  const a = new THREE.Vector3()
  const b = new THREE.Vector3()
  for (let i = 0; i <= stacks; i++) {
    const i0 = i * (slices + 1)
    const i1 = i0 + slices
    a.fromBufferAttribute(n, i0)
    b.fromBufferAttribute(n, i1)
    a.add(b).normalize()
    n.setXYZ(i0, a.x, a.y, a.z)
    n.setXYZ(i1, a.x, a.y, a.z)
  }
  n.needsUpdate = true
}

export type Quality = 'high' | 'lite'

export function createDoughGeometry(quality: Quality = 'high') {
  const slices = quality === 'high' ? 192 : 112
  const stacks = quality === 'high' ? 96 : 56
  const geo = new ParametricGeometry(
    (s, t, target) => surfacePoint(s * TAU, (t - 0.5) * TAU, 0, target),
    slices,
    stacks,
  )
  geo.computeVertexNormals()
  stitchSeam(geo, slices, stacks)
  // Pita terang khas donat goreng di sisi luar, puncak/dasar lebih matang.
  const colors: number[] = []
  for (let i = 0; i <= stacks; i++) {
    const phi = (i / stacks - 0.5) * TAU
    const band = Math.exp(-(((Math.abs(phi) - Math.PI / 2) / 0.22) ** 2))
    const top = Math.abs(Math.cos(phi))
    const k = 0.84 + 0.16 * band - 0.06 * top
    for (let j = 0; j <= slices; j++) colors.push(k, k, k)
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  return geo
}

/** Tepi glasir bergelombang organik + tetesan yang turun di sisi luar. */
const drips = [
  { c: 0.35, h: 0.62, w: 0.075 },
  { c: 1.12, h: 0.38, w: 0.06 },
  { c: 1.9, h: 0.78, w: 0.085 },
  { c: 2.75, h: 0.3, w: 0.055 },
  { c: 3.4, h: 0.55, w: 0.07 },
  { c: 4.3, h: 0.86, w: 0.08 },
  { c: 5.05, h: 0.42, w: 0.06 },
  { c: 5.7, h: 0.66, w: 0.075 },
]

function wrapDelta(a: number, b: number) {
  let d = a - b
  while (d > Math.PI) d -= TAU
  while (d < -Math.PI) d += TAU
  return d
}

export function glazeOuterEdge(u: number) {
  let a = 1.42 + 0.1 * Math.sin(4 * u + 0.6) + 0.06 * Math.sin(9 * u + 2) + 0.03 * Math.sin(17 * u)
  for (const d of drips) a += d.h * Math.exp(-((wrapDelta(u, d.c) / d.w) ** 4))
  return a
}

export function glazeInnerEdge(u: number) {
  return 1.18 + 0.12 * Math.sin(5 * u + 1.3) + 0.05 * Math.sin(11 * u + 0.2)
}

const GLAZE_T = 0.045

export function glazeOffset(s: number) {
  // s: -1 (tepi dalam) .. 1 (tepi luar). Profil tebal di tengah, bibir membulat di tepi.
  const body = Math.pow(Math.max(0, 1 - s ** 8), 0.55)
  const lip = 0.35 * Math.exp(-(((Math.abs(s) - 0.93) / 0.05) ** 2))
  return GLAZE_T * (body + lip) - 0.004
}

export function createGlazeGeometry(quality: Quality = 'high') {
  // tetesan sempit butuh sampel rapat di arah keliling
  const slices = quality === 'high' ? 720 : 420
  const stacks = quality === 'high' ? 48 : 28
  const geo = new ParametricGeometry(
    (s, t, target) => {
      const u = s * TAU
      const inner = -glazeInnerEdge(u)
      const outer = glazeOuterEdge(u)
      const phi = inner + (outer - inner) * t
      return surfacePoint(u, phi, glazeOffset(t * 2 - 1), target)
    },
    slices,
    stacks,
  )
  geo.computeVertexNormals()
  stitchSeam(geo, slices, stacks)
  return geo
}

export interface ToppingSet {
  geometry: THREE.BufferGeometry
  count: number
  matrices: THREE.Matrix4[]
  colors: THREE.Color[]
  roughness: number
}

const spec: Record<FlavorId, { count: number; geo: () => THREE.BufferGeometry; scale: [number, number, number]; jitter: number; roughness: number }> = {
  // serpihan cokelat: keping tipis tidak beraturan
  chocolate: { count: 42, geo: () => new THREE.BoxGeometry(0.15, 0.016, 0.07), scale: [1, 1, 1], jitter: 0.55, roughness: 0.45 },
  // stroberi kering beku: gumpalan berpori
  berry: { count: 58, geo: () => new THREE.DodecahedronGeometry(0.042, 0), scale: [1.2, 0.7, 1], jitter: 0.5, roughness: 0.85 },
  // remah pistachio
  matcha: { count: 120, geo: () => new THREE.IcosahedronGeometry(0.026, 0), scale: [1.2, 0.8, 1], jitter: 0.6, roughness: 0.7 },
  // kristal garam laut
  caramel: { count: 80, geo: () => new THREE.OctahedronGeometry(0.02, 0), scale: [1, 0.8, 1.2], jitter: 0.4, roughness: 0.25 },
}

export function createToppings(id: FlavorId, palette: string[]): ToppingSet {
  const rand = seeded(id.length * 131 + id.charCodeAt(0))
  const cfg = spec[id]
  const geometry = cfg.geo()
  const matrices: THREE.Matrix4[] = []
  const colors: THREE.Color[] = []
  const p = new THREE.Vector3()
  const n = new THREE.Vector3()
  const q = new THREE.Quaternion()
  const spin = new THREE.Quaternion()
  const up = new THREE.Vector3(0, 1, 0)
  const sc = new THREE.Vector3()
  for (let i = 0; i < cfg.count; i++) {
    const u = rand() * TAU
    // taburan jatuh dari atas: lebih banyak di puncak, sedikit di lereng
    const s = (rand() * 2 - 1) * 0.78
    const inner = -glazeInnerEdge(u)
    const outer = Math.min(glazeOuterEdge(u), 1.5)
    const t = (s + 1) / 2
    const phi = inner + (outer - inner) * t
    surfacePoint(u, phi, glazeOffset(s) + 0.006, p)
    surfaceNormal(u, phi, n)
    q.setFromUnitVectors(up, n)
    spin.setFromAxisAngle(n, rand() * TAU)
    q.premultiply(spin)
    const tilt = new THREE.Quaternion().setFromEuler(
      new THREE.Euler((rand() - 0.5) * cfg.jitter, 0, (rand() - 0.5) * cfg.jitter),
    )
    q.multiply(tilt)
    const k = 0.7 + rand() * 0.6
    sc.set(cfg.scale[0] * k * (0.8 + rand() * 0.4), cfg.scale[1] * k, cfg.scale[2] * k * (0.8 + rand() * 0.4))
    matrices.push(new THREE.Matrix4().compose(p.clone(), q.clone(), sc.clone()))
    const base = palette[Math.floor(rand() * palette.length)]
    colors.push(new THREE.Color(base).offsetHSL(0, 0, (rand() - 0.5) * 0.06))
  }
  return { geometry, count: cfg.count, matrices, colors, roughness: cfg.roughness }
}

/** Gerimis karamel: tabung tipis zig-zag di atas glasir (khusus Salted Caramel). */
export function createDrizzle(quality: Quality = 'high') {
  const pts: THREE.Vector3[] = []
  const steps = 260
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const u = t * TAU
    const s = 0.64 * Math.sin(t * TAU * 7 + 1.4 * Math.sin(t * TAU * 2) + 0.4) * (0.8 + 0.2 * Math.sin(t * TAU * 5 + 1))
    const inner = -glazeInnerEdge(u)
    const outer = Math.min(glazeOuterEdge(u), 1.45)
    const phi = inner + (outer - inner) * ((s + 1) / 2)
    pts.push(surfacePoint(u, phi, glazeOffset(s) + 0.004, new THREE.Vector3()))
  }
  const curve = new THREE.CatmullRomCurve3(pts, true)
  return new THREE.TubeGeometry(curve, quality === 'high' ? 900 : 480, 0.011, quality === 'high' ? 8 : 6, true)
}
