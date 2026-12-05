import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useBox } from '../../lib/box'
import { boxLabel, flavorById, renderSrc } from '../../lib/flavors'

const cols: Record<number, string> = { 4: 'grid-cols-2', 6: 'grid-cols-3', 12: 'grid-cols-4' }

/** Visual kotak: slot terisi donat dengan animasi spring; klik donat untuk mengeluarkannya. */
export function BoxSlots({ className = '' }: { className?: string }) {
  const { size, items, removeAt } = useBox()
  const slots = Array.from({ length: size }, (_, i) => items[i])
  return (
    <div className={`rounded-[32px] border border-crust bg-crust p-3 shadow-[0_40px_80px_-40px_rgba(59,31,20,0.5)] md:p-5 ${className}`}>
      <div className="flex items-center justify-between px-2 pb-3 md:pb-4">
        <span className="font-display text-xl">{boxLabel[size]}</span>
        <span className="text-sm font-bold tabular-nums text-cocoa">
          {items.length}/{size} slots filled
        </span>
      </div>
      <motion.ul layout className={`grid gap-2 rounded-[24px] bg-hero-choco p-2 md:gap-3 md:p-4 ${cols[size]}`} aria-label={`Box contents, ${items.length} of ${size} slots filled`}>
        {slots.map((id, i) => (
          <motion.li layout key={i} className="relative aspect-square rounded-full bg-canvas shadow-[inset_0_4px_12px_rgba(59,31,20,0.18)]">
            <AnimatePresence>
              {id && (
                <motion.button
                  key={`${id}-${i}`}
                  type="button"
                  onClick={() => removeAt(i)}
                  className="group absolute inset-0 rounded-full"
                  initial={{ y: -70, opacity: 0, scale: 0.5, rotate: -60 }}
                  animate={{ y: 0, opacity: 1, scale: 1, rotate: 0 }}
                  exit={{ opacity: 0, scale: 0.4 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 18 }}
                >
                  <img src={renderSrc(id, 'top')} alt="" className="size-full object-contain" />
                  <span className="sr-only">
                    Remove {flavorById[id].name} from slot {i + 1}
                  </span>
                  <span
                    aria-hidden="true"
                    className="absolute right-0 top-0 grid size-6 place-items-center rounded-full bg-ink text-on-dark opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                  >
                    <X size={14} />
                  </span>
                </motion.button>
              )}
            </AnimatePresence>
          </motion.li>
        ))}
      </motion.ul>
    </div>
  )
}
