import * as THREE from 'three'
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js'
import type { ToppingType } from '../../lib/flavors'
import { seeded } from '../../lib/random'

/**
 * Satu fungsi permukaan untuk adonan, glasir, dan topping, supaya glasir menempel tepat di atas roti.
 *   u   : sudut keliling cincin (0..2PI)
 *   phi : sudut keliling tabung; 0 = puncak, +PI/2 = pinggang luar, -PI/2 = sisi lubang, PI = dasar
 */
export const RING = 1
export const TUBE = 0.46
export const SQUASH = 0.8
const TAU = Math.PI * 2

export type Quality = 'high' | 'lite'

/** Deformasi organik ala roti (periodik di u & phi, jadi tanpa jahitan). */
export function organic(u: number, phi: number) {
  return (
    0.02 * Math.sin(3 * u + 0.7) * (0.6 + 0.4 * Math.cos(phi)) +
    0.013 * Math.sin(5 * u + 2 * phi + 1.3) +
    0.008 * Math.sin(11 * u - 3 * phi + 0.2) +
    0.005 * Math.sin(19 * u + 5 * phi + 2.1)
  )
}

export function surfacePoint(u: number, phi: number, off: number, target: THREE.Vector3) {
  const r = TUBE + organic(u, phi) + off
  const radial = RING + r * Math.sin(phi)
  return target.set(radial * Math.cos(u), r * Math.cos(phi) * SQUASH, radial * Math.sin(u))
}

const _a = new THREE.Vector3()
const _b = new THREE.Vector3()
const _c = new THREE.Vector3()

/** Normal permukaan lewat beda hingga (akurat juga setelah deformasi). */
export function surfaceNormal(u: number, phi: number, off: number, target: THREE.Vector3) {
  const e = 1e-3
  surfacePoint(u + e, phi, off, _a).sub(surfacePoint(u - e, phi, off, _c))
  surfacePoint(u, phi + e, off, _b).sub(surfacePoint(u, phi - e, off, _c))
  return target.crossVectors(_a, _b).normalize()
}

const BRIOCHE = new THREE.Color('#D89A5B')
const FRY_LINE = new THREE.Color('#ECC89B')

/**
 * Roti brioche: TorusGeometry (64 segmen tabung x 128 segmen keliling) yang verteksnya
 * dipetakan ulang ke permukaan organik. Warna verteks: #D89A5B dengan cincin pucat #ECC89B di pinggang.
 */
export function createDoughGeometry(quality: Quality = 'high') {
  const radial = quality === 'high' ? 64 : 40
  const tubular = quality === 'high' ? 128 : 80
  const geo = new THREE.TorusGeometry(RING, TUBE, radial, tubular)
  const pos = geo.attributes.position as THREE.BufferAttribute
  const nor = geo.attributes.normal as THREE.BufferAttribute
  const colors = new Float32Array(pos.count * 3)
  const p = new THREE.Vector3()
  const n = new THREE.Vector3()
  const c = new THREE.Color()
  for (let j = 0; j <= radial; j++) {
    // TorusGeometry: v = 0 di pinggang luar, naik ke atas (sumbu z) -> phi = PI/2 - v
    const v = (j / radial) * TAU
    const phi = Math.PI / 2 - v
    // jarak sudut ke pinggang luar (v = 0 atau 2PI) -> cincin pucat tipis (fry line)
    const dv = Math.min(v, TAU - v)
    const fry = Math.exp(-((dv / 0.085) ** 2))
    const crust = 0.9 + 0.1 * Math.sin(phi) ** 2
    for (let i = 0; i <= tubular; i++) {
      const u = (i / tubular) * TAU
      const idx = j * (tubular + 1) + i
      surfacePoint(u, phi, 0, p)
      surfaceNormal(u, phi, 0, n)
      pos.setXYZ(idx, p.x, p.y, p.z)
      nor.setXYZ(idx, n.x, n.y, n.z)
      c.copy(BRIOCHE).lerp(FRY_LINE, Math.min(1, fry)).multiplyScalar(crust)
      colors.set([c.r, c.g, c.b], idx * 3)
    }
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  // pemetaan (y <-> z) adalah pencerminan: balik urutan segitiga agar sisi depan tetap menghadap luar
  const index = geo.index!
  for (let k = 0; k < index.count; k += 3) {
    const b = index.getX(k + 1)
    index.setX(k + 1, index.getX(k + 2))
    index.setX(k + 2, b)
  }
  geo.computeBoundingSphere()
  return geo
}

/** 9 tetesan tak simetris di sisi luar (u pusat, tinggi radian, lebar). */
const drips = [
  { c: 0.2, h: 0.62, w: 0.07 },
  { c: 0.95, h: 0.42, w: 0.06 },
  { c: 1.62, h: 0.86, w: 0.08 },
  { c: 2.35, h: 0.34, w: 0.055 },
  { c: 3.0, h: 0.7, w: 0.075 },
  { c: 3.72, h: 0.52, w: 0.065 },
  { c: 4.4, h: 0.94, w: 0.085 },
  { c: 5.1, h: 0.4, w: 0.06 },
  { c: 5.72, h: 0.74, w: 0.075 },
]

function wrapDelta(a: number, b: number) {
  let d = a - b
  while (d > Math.PI) d -= TAU
  while (d < -Math.PI) d += TAU
  return d
}

/** Tepi luar glasir: di atas fry line, bergelombang, plus tetesan yang turun melewati pinggang. */
export function glazeOuterEdge(u: number) {
  let a = 1.12 + 0.1 * Math.sin(4 * u + 0.6) + 0.06 * Math.sin(9 * u + 2) + 0.03 * Math.sin(17 * u)
  for (const d of drips) a += d.h * Math.exp(-((wrapDelta(u, d.c) / d.w) ** 4))
  return a
}

export function glazeInnerEdge(u: number) {
  return 1.15 + 0.12 * Math.sin(5 * u + 1.3) + 0.05 * Math.sin(11 * u + 0.2)
}

const GLAZE_T = 0.05

/** s: -1 (tepi dalam) .. 1 (tepi luar). Tebal di tengah, bibir membulat di tepi. */
export function glazeOffset(s: number) {
  const body = Math.pow(Math.max(0, 1 - s ** 8), 0.55)
  const lip = 0.38 * Math.exp(-(((Math.abs(s) - 0.93) / 0.05) ** 2))
  return GLAZE_T * (body + lip) - 0.004
}

function glazePoint(s: number, t: number, target: THREE.Vector3) {
  const u = s * TAU
  const inner = -glazeInnerEdge(u)
  const phi = inner + (glazeOuterEdge(u) - inner) * t
  return surfacePoint(u, phi, glazeOffset(t * 2 - 1), target)
}

/** Lapisan glasir tebal di separuh atas, dengan normal hasil beda hingga (mulus di jahitan). */
export function createGlazeGeometry(quality: Quality = 'high') {
  const slices = quality === 'high' ? 720 : 420
  const stacks = quality === 'high' ? 48 : 30
  const geo = new ParametricGeometry(glazePoint, slices, stacks)
  const nor = geo.attributes.normal as THREE.BufferAttribute
  const a = new THREE.Vector3()
  const b = new THREE.Vector3()
  const c = new THREE.Vector3()
  const n = new THREE.Vector3()
  const e = 1e-4
  for (let i = 0; i <= stacks; i++) {
    const t = Math.min(1 - e, Math.max(e, i / stacks))
    for (let j = 0; j <= slices; j++) {
      const s = j / slices
      glazePoint(s + e, t, a).sub(glazePoint(s - e, t, c))
      glazePoint(s, t + e, b).sub(glazePoint(s, t - e, c))
      n.crossVectors(a, b).normalize()
      nor.setXYZ(i * (slices + 1) + j, n.x, n.y, n.z)
    }
  }
  return geo
}

/* ---------------------------------------------------------------- toppings */

export interface ToppingParticle {
  /** indeks grup instanced (geometri berbeda) dan indeks di dalam grup */
  group: number
  slot: number
  local: THREE.Matrix4
  color: THREE.Color
  /** parameter deterministik untuk koreografi rontok */
  releaseThreshold: number
  fallSpeed: number
  driftX: number
  tumbleSpeed: number
  tumbleAxis: THREE.Vector3
}

export interface ToppingGroup {
  geometry: THREE.BufferGeometry
  count: number
  roughness: number
  metalness: number
  clearcoat: number
}

export interface ToppingSet {
  groups: ToppingGroup[]
  particles: ToppingParticle[]
}

type Orient = 'flat' | 'lengthwise' | 'chunk'

interface GroupSpec {
  count: number
  geometry: () => THREE.BufferGeometry
  colors: (palette: string[]) => string[]
  orient: Orient
  lift: number
  scale: [number, number]
  roughness: number
  metalness?: number
  clearcoat?: number
}

export const TOPPING_COUNT = 44

const specs: Record<ToppingType, GroupSpec[]> = {
  // serutan cokelat pipih + aksen remah emas
  shavings: [
    { count: 36, geometry: () => new THREE.BoxGeometry(0.08, 0.015, 0.045), colors: (p) => p.slice(0, 2), orient: 'flat', lift: 0.008, scale: [0.8, 1.35], roughness: 0.45 },
    { count: 8, geometry: () => new THREE.DodecahedronGeometry(0.016, 0), colors: (p) => [p[2]], orient: 'chunk', lift: 0.006, scale: [0.8, 1.2], roughness: 0.3, metalness: 0.65 },
  ],
  // sprinkles kapsul warna-warni
  sprinkles: [
    { count: 44, geometry: () => new THREE.CapsuleGeometry(0.022, 0.09, 6, 12), colors: (p) => p, orient: 'lengthwise', lift: 0.018, scale: [0.85, 1.1], roughness: 0.35, clearcoat: 0.6 },
  ],
  // cacahan pistachio & cokelat putih
  pistachio: [
    { count: 44, geometry: () => new THREE.DodecahedronGeometry(0.04, 0), colors: (p) => [p[0], p[0], p[1], p[2]], orient: 'chunk', lift: 0.004, scale: [0.6, 1.1], roughness: 0.7 },
  ],
  // remah biskuit karamel + kristal garam laut
  biscoff: [
    { count: 28, geometry: () => new THREE.DodecahedronGeometry(0.035, 0), colors: (p) => p.slice(0, 2), orient: 'chunk', lift: 0.004, scale: [0.7, 1.2], roughness: 0.85 },
    { count: 16, geometry: () => new THREE.BoxGeometry(0.028, 0.028, 0.028), colors: (p) => [p[2]], orient: 'chunk', lift: 0.008, scale: [0.6, 1], roughness: 0.08, clearcoat: 1 },
  ],
}

const UP = new THREE.Vector3(0, 1, 0)

export function createToppings(type: ToppingType, palette: string[]): ToppingSet {
  const rand = seeded(type.length * 131 + type.charCodeAt(0) * 7)
  const groups: ToppingGroup[] = []
  const particles: ToppingParticle[] = []
  const p = new THREE.Vector3()
  const n = new THREE.Vector3()
  const t = new THREE.Vector3()
  const q = new THREE.Quaternion()
  const spin = new THREE.Quaternion()
  const scl = new THREE.Vector3()

  specs[type].forEach((spec, g) => {
    groups.push({
      geometry: spec.geometry(),
      count: spec.count,
      roughness: spec.roughness,
      metalness: spec.metalness ?? 0,
      clearcoat: spec.clearcoat ?? 0,
    })
    const cols = spec.colors(palette)
    for (let k = 0; k < spec.count; k++) {
      const u = rand() * TAU
      const s = (rand() * 2 - 1) * 0.78
      const inner = -glazeInnerEdge(u)
      const outer = Math.min(glazeOuterEdge(u), 1.2)
      const phi = inner + (outer - inner) * ((s + 1) / 2)
      const off = glazeOffset(s)
      surfacePoint(u, phi, off + spec.lift, p)
      surfaceNormal(u, phi, off, n)

      if (spec.orient === 'flat') {
        q.setFromUnitVectors(UP, n)
        spin.setFromAxisAngle(n, rand() * TAU)
        q.premultiply(spin)
      } else if (spec.orient === 'lengthwise') {
        // sumbu kapsul (Y) rebah sejajar permukaan, arah acak
        t.set(rand() - 0.5, rand() - 0.5, rand() - 0.5).cross(n).normalize()
        q.setFromUnitVectors(UP, t)
      } else {
        q.setFromEuler(new THREE.Euler(rand() * TAU, rand() * TAU, rand() * TAU))
      }
      const k1 = spec.scale[0] + rand() * (spec.scale[1] - spec.scale[0])
      scl.set(k1 * (0.85 + rand() * 0.3), k1 * (spec.orient === 'chunk' ? 0.7 + rand() * 0.3 : 1), k1 * (0.85 + rand() * 0.3))

      particles.push({
        group: g,
        slot: k,
        local: new THREE.Matrix4().compose(p.clone(), q.clone(), scl.clone()),
        color: new THREE.Color(cols[Math.floor(rand() * cols.length)]).offsetHSL(0, 0, (rand() - 0.5) * 0.05),
        releaseThreshold: 0.12 + rand() * 0.24,
        fallSpeed: 2.8 + rand() * 2.4,
        driftX: (rand() - 0.5) * 1.2,
        tumbleSpeed: 2 + rand() * 4,
        tumbleAxis: new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize(),
      })
    }
  })
  return { groups, particles }
}
