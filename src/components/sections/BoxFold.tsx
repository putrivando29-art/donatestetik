import { motion } from 'framer-motion'
import { useFold } from '../../lib/fold'

const ease = [0.76, 0, 0.24, 1] as const

/** Tirai "Box-Fold": dua tutup box (#1E120C) melipat menutup layar lalu membuka lagi. */
export function BoxFold() {
  const { phase, onClosed, onOpened } = useFold()
  if (phase === 'idle') return null
  const closed = phase === 'closing'
  return (
    <div aria-hidden="true" className="on-dark pointer-events-auto fixed inset-0 z-[90] [perspective:1600px]">
      <motion.div
        className="absolute inset-x-0 top-0 h-1/2 origin-top bg-dark"
        initial={{ rotateX: -92, opacity: 0.6 }}
        animate={closed ? { rotateX: 0, opacity: 1 } : { rotateX: -92, opacity: 0.6 }}
        transition={{ duration: 0.55, ease }}
        onAnimationComplete={() => (closed ? setTimeout(onClosed, 160) : onOpened())}
      >
        <div className="absolute inset-x-0 bottom-0 h-px bg-[#3B1F14]" />
      </motion.div>
      <motion.div
        className="absolute inset-x-0 bottom-0 h-1/2 origin-bottom bg-dark"
        initial={{ rotateX: 92, opacity: 0.6 }}
        animate={closed ? { rotateX: 0, opacity: 1 } : { rotateX: 92, opacity: 0.6 }}
        transition={{ duration: 0.55, ease, delay: closed ? 0.06 : 0 }}
      />
      <motion.div
        className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-2"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={closed ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.9 }}
        transition={{ duration: 0.35, delay: closed ? 0.3 : 0 }}
      >
        <div className="rounded-full border border-gold/60 px-5 py-2 font-display text-2xl text-gold">Velvet Dough</div>
        <span className="text-[11px] font-bold tracking-[0.3em] text-on-dark">HANDLE WITH CARE</span>
      </motion.div>
    </div>
  )
}
