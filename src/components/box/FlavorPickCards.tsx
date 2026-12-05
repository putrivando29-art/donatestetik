import { motion } from 'framer-motion'
import { Plus } from 'lucide-react'
import { useBox } from '../../lib/box'
import { flavors, formatIDR, renderSrc } from '../../lib/flavors'
import { rise, stagger } from '../../lib/variants'
import { TiltCard } from '../ui/TiltCard'

/** Kartu rasa ber-tilt 3D; klik kartu untuk mengisi slot kotak. */
export function FlavorPickCards({ compact = false }: { compact?: boolean }) {
  const { add, isFull, items } = useBox()
  return (
    <motion.ul
      variants={stagger}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
      className="grid grid-cols-2 gap-3 md:gap-4"
    >
      {flavors.map((f) => {
        const count = items.filter((x) => x === f.id).length
        return (
          <motion.li key={f.id} variants={rise}>
            <TiltCard className="h-full">
              <button
                type="button"
                disabled={isFull}
                onClick={() => add(f.id)}
                className="flex h-full w-full flex-col text-left focus-visible:outline-offset-[-4px] disabled:cursor-not-allowed"
              >
                <span data-cursor="VIEW" className="relative block aspect-[4/3] w-full" style={{ background: f.heroBg }}>
                  <img
                    src={renderSrc(f.id, 'angle')}
                    alt=""
                    width={900}
                    height={900}
                    loading="lazy"
                    className="absolute inset-0 size-full object-contain p-2 [transform:translateZ(30px)]"
                  />
                  {count > 0 && (
                    <motion.span
                      key={count}
                      initial={{ scale: 0.4 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 14 }}
                      className="absolute right-3 top-3 grid size-8 place-items-center rounded-full bg-ink text-sm font-bold text-on-dark"
                    >
                      {count}
                      <span className="sr-only"> di kotak</span>
                    </motion.span>
                  )}
                </span>
                <span className={`flex flex-1 flex-col ${compact ? 'p-3 md:p-4' : 'p-4 md:p-5'}`}>
                  <span className={`font-display font-extrabold tracking-[-0.03em] ${compact ? 'text-lg' : 'text-xl md:text-2xl'}`}>{f.name}</span>
                  {!compact && <span className="mt-1 hidden text-sm text-cocoa sm:block">{f.notes.join(' · ')}</span>}
                  <span className="mt-auto flex items-center justify-between gap-2 pt-3">
                    <span className="text-sm font-bold text-cocoa">{formatIDR(f.price)}</span>
                    <span aria-hidden="true" className="grid size-9 place-items-center rounded-full bg-cta text-white">
                      <Plus size={18} />
                    </span>
                  </span>
                  <span className="sr-only">Tambahkan ke kotak</span>
                </span>
              </button>
            </TiltCard>
          </motion.li>
        )
      })}
    </motion.ul>
  )
}
