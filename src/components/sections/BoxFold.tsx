import { motion } from 'framer-motion'
import { useFold } from '../../lib/fold'
import { Emblem } from '../ui/Emblem'

const ease = [0.76, 0, 0.24, 1] as const
const closedTop = { rotateX: 0, y: '0%' }
const openTop = { rotateX: -88, y: '-4%' }
const closedBottom = { rotateX: 0, y: '0%' }
const openBottom = { rotateX: 88, y: '4%' }

/**
 * Tirai Box-Fold: dua lipatan kotak #1E120C menutup dari atas & bawah dengan emblem di tengah,
 * lalu membuka menampilkan halaman tujuan. Hanya transform & opacity.
 */
export function BoxFold() {
  const { phase, onClosed, onOpened } = useFold()
  if (phase === 'idle') return null
  const closing = phase === 'closing'
  // saat mount langsung di fase "open" (back/forward), mulai dari keadaan tertutup
  const startClosed = phase === 'open'
  return (
    <div className="on-dark fixed inset-0 z-[90] [perspective:1800px]" aria-hidden="true">
      <motion.div
        className="absolute inset-x-0 top-0 h-[50.5%] origin-top bg-dark"
        initial={startClosed ? closedTop : openTop}
        animate={closing ? closedTop : openTop}
        transition={{ duration: 0.6, ease }}
        onAnimationComplete={() => (closing ? window.setTimeout(onClosed, 220) : onOpened())}
      >
        <div className="absolute inset-x-0 bottom-0 h-px bg-melt" />
      </motion.div>
      <motion.div
        className="absolute inset-x-0 bottom-0 h-[50.5%] origin-bottom bg-dark"
        initial={startClosed ? closedBottom : openBottom}
        animate={closing ? closedBottom : openBottom}
        transition={{ duration: 0.6, ease, delay: closing ? 0.05 : 0 }}
      />
      <motion.div
        className="absolute left-1/2 top-1/2 size-[148px] -translate-x-1/2 -translate-y-1/2 md:size-[184px]"
        initial={startClosed ? { opacity: 1, scale: 1, rotate: 0 } : { opacity: 0, scale: 0.6, rotate: -90 }}
        animate={closing ? { opacity: 1, scale: 1, rotate: 0 } : { opacity: 0, scale: 0.7, rotate: 45 }}
        transition={closing ? { type: 'spring', stiffness: 260, damping: 18, delay: 0.32 } : { duration: 0.3, ease }}
      >
        <Emblem className="size-full" />
      </motion.div>
    </div>
  )
}
