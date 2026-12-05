import { useEffect, useRef, type MutableRefObject } from 'react'
import { seeded } from '../../lib/random'
import { throwPhase } from '../../lib/throwSplat'
import { DRIP_W, hangingPath, type Drip } from './drip'

/** Bercak glasir di "kaca layar". viewBox 1000 x 1000 direntang ke 100vw x 100vh. */
const V = 1000
const C = V / 2
const BLOB_R = 300
const MIN_K = 0.78
/** Skala saat bercak menutup penuh: radius terkecil melewati sudut layar (jarak 707). */
const COVER_SCALE = (Math.hypot(C, C) / (BLOB_R * MIN_K)) * 1.04

const f = (n: number) => n.toFixed(1)

/** Kontur organik bergelombang: kurva Catmull-Rom tertutup -> Bezier kubik. */
function blobPath() {
  const n = 36
  const pts: [number, number][] = []
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2
    const k = 1 + 0.1 * Math.sin(3 * a + 1) + 0.07 * Math.sin(7 * a) + 0.05 * Math.sin(11 * a + 2)
    const r = BLOB_R * Math.max(MIN_K, k)
    pts.push([C + Math.cos(a) * r, C + Math.sin(a) * r])
  }
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n]
    const p1 = pts[i]
    const p2 = pts[(i + 1) % n]
    const p3 = pts[(i + 2) % n]
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`
  }
  return `${d}Z`
}

const rand = seeded(1207)
/** Cipratan kecil di sekitar bercak (ikut membesar bersama bercak). */
const splatter = Array.from({ length: 16 }, (_, i) => {
  const a = (i / 16) * Math.PI * 2 + rand() * 0.3
  const r = BLOB_R * (1.08 + rand() * 0.38)
  return { cx: C + Math.cos(a) * r, cy: C + Math.sin(a) * r, rx: 5 + rand() * 16, ry: 5 + rand() * 9, rot: (a * 180) / Math.PI }
})

/** 8 tetesan kental tak simetris (koordinat x 0-1440 milik generator drip, diskalakan ke viewBox). */
const runs: Drip[] = [
  { x: 90, w: 70, len: 170 },
  { x: 270, w: 110, len: 290 },
  { x: 450, w: 64, len: 130 },
  { x: 630, w: 120, len: 340 },
  { x: 820, w: 80, len: 210 },
  { x: 1000, w: 108, len: 270 },
  { x: 1170, w: 66, len: 150 },
  { x: 1350, w: 84, len: 230 },
]

const BLOB = blobPath()
const meltFill = { fill: 'var(--active-melt-color)' }
// lapisan tebal: 14% ke arah warna teks rasa agar tetesan terbaca di keempat rasa;
// kontras teks di atasnya tetap 9.09 / 6.23 / 5.12 / 5.55 (dihitung, WCAG)
const thickFill = { fill: 'color-mix(in srgb, var(--active-melt-color) 86%, var(--active-melt-text))' }
const sheen = { stroke: 'color-mix(in srgb, var(--active-melt-color) 62%, #FFFDF9)' }

/**
 * Layer 3: glasir menempel di kaca. Seluruh bentuk dihitung dari p setiap update,
 * jadi scroll balik menyedot lelehan naik lalu menyusutkan bercak secara presisi.
 */
export function ScreenGlazeSplatSVG({ updateRef }: { updateRef: MutableRefObject<((p: number) => void) | null> }) {
  const splat = useRef<SVGGElement>(null)
  const thick = useRef<SVGPathElement>(null)

  useEffect(() => {
    let lastD = ''
    updateRef.current = (p: number) => {
      const ph = throwPhase(p)
      const g = splat.current
      if (g) {
        // ease-out: menghantam cepat lalu melambat saat menutup kaca
        const k = 1 - (1 - ph.splat) * (1 - ph.splat)
        g.style.transform = `scale(${(k * COVER_SCALE).toFixed(4)})`
        g.style.opacity = ph.splat > 0 ? '1' : '0'
      }
      // Fase 3: pita tebal melorot dan tetesan memanjang proporsional t3
      const t3 = ph.t3
      const base = 330 + 300 * t3
      const d = t3 > 0 ? hangingPath(base, 0.15 + 1.25 * t3, runs) : ''
      if (d !== lastD) {
        lastD = d
        thick.current?.setAttribute('d', d)
      }
      const o = t3 > 0 ? String(Math.min(1, t3 * 6)) : '0'
      if (thick.current) thick.current.style.opacity = o
    }
    updateRef.current(0)
    return () => {
      updateRef.current = null
    }
  }, [updateRef])

  return (
    <svg aria-hidden="true" className="pointer-events-none absolute inset-0 z-30 size-full" viewBox={`0 0 ${V} ${V}`} preserveAspectRatio="none">
      <g ref={splat} style={{ transformOrigin: `${C}px ${C}px`, transform: 'scale(0)', opacity: 0 }}>
        <path d={BLOB} className="transition-colors duration-500" style={meltFill} />
        {/* kilau basah di tepi bercak */}
        <path d={BLOB} fill="none" strokeWidth={3} vectorEffect="non-scaling-stroke" opacity={0.7} style={sheen} />
        {splatter.map((s, i) => (
          <ellipse key={i} cx={s.cx} cy={s.cy} rx={s.rx} ry={s.ry} transform={`rotate(${s.rot} ${s.cx} ${s.cy})`} style={meltFill} />
        ))}
        <ellipse cx={C - 150} cy={C - 170} rx={70} ry={16} transform={`rotate(-32 ${C - 150} ${C - 170})`} fill="#FFFDF9" opacity={0.16} />
      </g>
      <g transform={`scale(${V / DRIP_W} 1)`}>
        <path ref={thick} style={{ ...thickFill, opacity: 0 }} />
      </g>
    </svg>
  )
}
