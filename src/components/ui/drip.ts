/**
 * Generator path "Melted Chocolate Drip Wave".
 * Struktur perintah path selalu sama untuk versi pendek & panjang,
 * sehingga GSAP dapat menginterpolasi atribut d angka per angka.
 */
export const DRIP_W = 1440

export interface Drip {
  x: number
  w: number
  len: number
}

export const dripSet: Drip[] = [
  { x: 70, w: 26, len: 46 },
  { x: 210, w: 40, len: 92 },
  { x: 330, w: 22, len: 34 },
  { x: 470, w: 34, len: 128 },
  { x: 600, w: 24, len: 52 },
  { x: 735, w: 44, len: 104 },
  { x: 880, w: 26, len: 40 },
  { x: 1010, w: 36, len: 140 },
  { x: 1150, w: 24, len: 58 },
  { x: 1280, w: 40, len: 96 },
  { x: 1395, w: 22, len: 38 },
]

const f = (n: number) => n.toFixed(1)

/** Tirai menggantung dari atas: pita setebal `base`, tetesan bulat turun ke bawah. */
export function hangingPath(base: number, scale: number, drips: Drip[] = dripSet) {
  let d = `M0 0L${DRIP_W} 0L${DRIP_W} ${f(base)}`
  const list = [...drips].sort((a, b) => b.x - a.x)
  let cursor = DRIP_W
  list.forEach((dr, i) => {
    const h = dr.w / 2
    const L = Math.max(dr.len * scale, h * 1.2)
    const r = h * 0.9
    const wob = (i % 2 ? 1 : -1) * 4
    // tepi bergelombang menuju tetesan
    d += `Q${f((cursor + dr.x + h + r) / 2)} ${f(base + wob)} ${f(dr.x + h + r)} ${f(base)}`
    d += `C${f(dr.x + h)} ${f(base)} ${f(dr.x + h)} ${f(base + r * 0.5)} ${f(dr.x + h)} ${f(base + r)}`
    d += `L${f(dr.x + h * 0.92)} ${f(base + L - h)}`
    d += `C${f(dr.x + h * 1.45)} ${f(base + L - h * 0.1)} ${f(dr.x + h * 1.05)} ${f(base + L + h * 0.95)} ${f(dr.x)} ${f(base + L + h * 0.95)}`
    d += `C${f(dr.x - h * 1.05)} ${f(base + L + h * 0.95)} ${f(dr.x - h * 1.45)} ${f(base + L - h * 0.1)} ${f(dr.x - h * 0.92)} ${f(base + L - h)}`
    d += `L${f(dr.x - h)} ${f(base + r)}`
    d += `C${f(dr.x - h)} ${f(base + r * 0.5)} ${f(dr.x - h)} ${f(base)} ${f(dr.x - h - r)} ${f(base)}`
    cursor = dr.x - h - r
  })
  d += `Q${f(cursor / 2)} ${f(base + 5)} 0 ${f(base)}Z`
  return d
}

/** Permukaan cokelat leleh yang naik dari bawah (tinggi kotak = h). */
export function risingPath(h: number, level: number, amp: number) {
  const seg = 8
  const step = DRIP_W / seg
  let d = `M0 ${f(h)}L0 ${f(h - level)}`
  for (let i = 0; i < seg; i++) {
    const x0 = i * step
    const up = i % 2 === 0 ? amp : -amp * 0.6
    d += `C${f(x0 + step * 0.35)} ${f(h - level - up)} ${f(x0 + step * 0.65)} ${f(h - level - up)} ${f(x0 + step)} ${f(h - level)}`
  }
  d += `L${DRIP_W} ${f(h)}Z`
  return d
}

/**
 * Tirai luberan Hero: 7 tetesan tebal & asimetris (viewBox 1440 x 1000).
 * Rentang x setiap tetesan (x +- 1.9 * w/2) dijaga tidak saling tumpang.
 */
export const CURTAIN_H = 1000
export const curtainDrips: Drip[] = [
  { x: 120, w: 110, len: 180 },
  { x: 330, w: 80, len: 300 },
  { x: 560, w: 140, len: 220 },
  { x: 780, w: 90, len: 340 },
  { x: 990, w: 120, len: 160 },
  { x: 1200, w: 100, len: 280 },
  { x: 1370, w: 70, len: 200 },
]
/** Awal: seluruh tirai (termasuk ujung tetesan) di atas viewBox. */
export const curtainStart = hangingPath(-340, 0.7, curtainDrips)
/** Akhir: pita melewati dasar viewBox, layar tertutup 100%. */
export const curtainEnd = hangingPath(CURTAIN_H + 12, 1.25, curtainDrips)

/** Satu tetesan menggantung dari pita setebal `base` (untuk animasi scaleY per tetesan). */
export function singleDripPath(dr: Drip, base: number) {
  const h = dr.w / 2
  const L = Math.max(dr.len, h * 1.2)
  const r = h * 0.9
  let d = `M${f(dr.x + h + r)} 0L${f(dr.x + h + r)} ${f(base)}`
  d += `C${f(dr.x + h)} ${f(base)} ${f(dr.x + h)} ${f(base + r * 0.5)} ${f(dr.x + h)} ${f(base + r)}`
  d += `L${f(dr.x + h * 0.92)} ${f(base + L - h)}`
  d += `C${f(dr.x + h * 1.45)} ${f(base + L - h * 0.1)} ${f(dr.x + h * 1.05)} ${f(base + L + h * 0.95)} ${f(dr.x)} ${f(base + L + h * 0.95)}`
  d += `C${f(dr.x - h * 1.05)} ${f(base + L + h * 0.95)} ${f(dr.x - h * 1.45)} ${f(base + L - h * 0.1)} ${f(dr.x - h * 0.92)} ${f(base + L - h)}`
  d += `L${f(dr.x - h)} ${f(base + r)}`
  d += `C${f(dr.x - h)} ${f(base + r * 0.5)} ${f(dr.x - h)} ${f(base)} ${f(dr.x - h - r)} ${f(base)}`
  d += `L${f(dr.x - h - r)} 0Z`
  return d
}
