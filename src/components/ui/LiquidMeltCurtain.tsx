import type { Ref } from 'react'
import { CURTAIN_H, curtainStart, DRIP_W } from './drip'

/**
 * Tirai cokelat/glasir leleh selebar layar. Warna selalu dari var(--active-melt-color),
 * jadi mengikuti rasa aktif. Atribut d di-tween oleh timeline scroll Hero.
 */
export function LiquidMeltCurtain({ pathRef }: { pathRef: Ref<SVGPathElement> }) {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 size-full"
      viewBox={`0 0 ${DRIP_W} ${CURTAIN_H}`}
      preserveAspectRatio="none"
    >
      <path ref={pathRef} d={curtainStart} className="transition-colors duration-500" style={{ fill: 'var(--active-melt-color)' }} />
    </svg>
  )
}
