/**
 * Rumus 4 fase "Lempar -> Splat -> Meluber -> Rewind".
 * Semua nilai adalah fungsi murni dari progres scroll p (0..1): tidak ada state "sudah splat",
 * sehingga scroll balik me-rewind setiap frame secara presisi.
 */
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
export const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}

export interface ThrowPhase {
  /** Fase 1 (0.00-0.38) */
  t1: number
  easeIn: number
  /** Fase 2 (0.36-0.50) */
  t2: number
  /** Fase 3 (0.48-1.00) */
  t3: number
  /** opacity roti & glasir 3D: 1 -> 0 pada p 0.44-0.50 */
  bodyOpacity: number
  /** skala bercak glasir: 0 pada p 0.36, menutup penuh layar pada p 0.48 */
  splat: number
  /** konten "Crafted to Melt": 0 -> 1 pada p 0.56-0.82 */
  content: number
  /** tetesan tepi bawah seksi: muncul setelah p 0.85 */
  edge: number
}

export function throwPhase(p: number): ThrowPhase {
  const t1 = clamp01(p / 0.38)
  return {
    t1,
    easeIn: t1 * t1,
    t2: clamp01((p - 0.36) / 0.14),
    t3: clamp01((p - 0.48) / 0.52),
    bodyOpacity: 1 - clamp01((p - 0.44) / 0.06),
    splat: clamp01((p - 0.36) / 0.12),
    content: clamp01((p - 0.56) / 0.26),
    edge: clamp01((p - 0.85) / 0.08),
  }
}
