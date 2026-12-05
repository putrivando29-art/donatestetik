import { motion, useMotionValue, useSpring } from 'framer-motion'
import { useRef, type ReactNode, type MouseEvent as RMouseEvent } from 'react'
import { flavors } from '../../lib/flavors'
import { useFinePointer, useReducedMotion } from '../../lib/motion'
import { useTheme } from '../../lib/theme'

type Variant = 'theme' | 'choco' | 'gold'

const palette: Record<Variant, { base: string; fill: string; text: string }> = {
  // warna tema Hero (teks putih lulus kontras di keempat preset)
  theme: { base: 'var(--hero-cta)', fill: 'var(--hero-cta-hover)', text: '#FFFFFF' },
  choco: { base: '#6B2F1A', fill: '#4E2010', text: '#FFFFFF' },
  // di latar gelap: emas dengan teks gelap (tidak pernah teks putih di atas emas)
  gold: { base: '#F4C382', fill: '#FAF3EB', text: '#1E120C' },
}

interface Props {
  children: ReactNode
  href?: string
  onClick?: (e: RMouseEvent<HTMLElement>) => void
  variant?: Variant
  cursor?: string
  className?: string
  disabled?: boolean
  type?: 'button' | 'submit'
  ariaLabel?: string
}

/** CTA magnetik: tertarik ke kursor, isian cair naik dari bawah, klik memantul. */
export function MagneticButton({ children, href, onClick, variant = 'theme', cursor, className = '', disabled, type = 'button', ariaLabel }: Props) {
  const fine = useFinePointer()
  const reduced = useReducedMotion()
  const ref = useRef<HTMLElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 220, damping: 16, mass: 0.6 })
  const sy = useSpring(y, { stiffness: 220, damping: 16, mass: 0.6 })
  const c = palette[variant]
  const { flavor } = useTheme()

  const onMove = (e: RMouseEvent<HTMLElement>) => {
    if (!fine || reduced || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    x.set((e.clientX - (r.left + r.width / 2)) * 0.3)
    y.set((e.clientY - (r.top + r.height / 2)) * 0.4)
  }
  const reset = () => {
    x.set(0)
    y.set(0)
  }

  const inner = (
    <>
      {variant === 'theme' &&
        flavors.map((f) => (
          // warna CTA tema berpindah lewat crossfade (opacity), bukan animasi warna
          <span
            key={f.id}
            aria-hidden="true"
            className="absolute inset-0 -z-10 transition-opacity duration-700"
            style={{ background: f.cta, opacity: f.id === flavor.id ? 1 : 0 }}
          />
        ))}
      <span aria-hidden="true" className="liquid absolute inset-x-[-6%] bottom-0 top-[-30%]" style={{ color: variant === 'theme' ? flavor.ctaHover : c.fill }}>
        <svg className="absolute left-0 top-0 h-5 w-full" viewBox="0 0 120 20" preserveAspectRatio="none">
          <path d="M0 20V10c10-6 20-6 30 0s20 6 30 0 20-6 30 0 20 6 30 0v10Z" fill="currentColor" />
        </svg>
        <span className="absolute inset-x-0 bottom-0 top-[19px]" style={{ background: 'currentColor' }} />
      </span>
      <span className="relative z-10 flex items-center gap-2">{children}</span>
    </>
  )

  const shared = {
    ref: ref as never,
    onMouseMove: onMove,
    onMouseLeave: reset,
    onBlur: reset,
    onClick,
    'data-cursor': cursor,
    'aria-label': ariaLabel,
    style: { x: sx, y: sy, background: variant === 'theme' ? 'transparent' : c.base, color: c.text },
    whileTap: { scale: 0.92 },
    transition: { type: 'spring' as const, stiffness: 500, damping: 14 },
    className: `magnetic group relative inline-flex min-h-12 items-center justify-center overflow-hidden rounded-full px-7 text-[15px] font-bold tracking-tight isolate disabled:opacity-50 ${className}`,
  }

  return href ? (
    <motion.a href={href} {...shared}>
      {inner}
    </motion.a>
  ) : (
    <motion.button type={type} disabled={disabled} {...shared}>
      {inner}
    </motion.button>
  )
}
