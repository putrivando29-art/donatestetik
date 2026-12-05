import { motion } from 'framer-motion'
import { easeVelvet } from '../../lib/motion'

const tags = { h1: motion.h1, h2: motion.h2, h3: motion.h3, p: motion.p }
type Tag = keyof typeof tags

interface Props {
  lines: string[]
  as?: Tag
  className?: string
  /** Bila diberikan, animasi dikendalikan manual (mis. menunggu loader). */
  play?: boolean
  delay?: number
  id?: string
}

/**
 * Teks muncul per baris dari balik masker.
 * Pengamat viewport dipasang di elemen induk: anak yang ter-clip masker tidak pernah "terlihat" oleh IntersectionObserver.
 */
export function MaskedTextReveal({ lines, as = 'h2', className = '', play, delay = 0, id }: Props) {
  const MotionTag = tags[as]
  const controlled = play !== undefined
  const trigger = controlled
    ? { animate: play ? 'show' : 'hidden' }
    : { whileInView: 'show', viewport: { once: true, amount: 0.4 } }
  return (
    <MotionTag className={className} id={id} initial="hidden" {...trigger}>
      <span className="sr-only">{lines.join(' ')}</span>
      {lines.map((line, i) => (
        <span key={i} className="line-mask" aria-hidden="true">
          <motion.span
            variants={{
              hidden: { y: '110%' },
              show: { y: '0%', transition: { duration: 1, ease: easeVelvet, delay: delay + i * 0.08 } },
            }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </MotionTag>
  )
}
