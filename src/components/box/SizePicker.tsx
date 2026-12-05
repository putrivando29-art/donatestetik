import { motion } from 'framer-motion'
import { useBox } from '../../lib/box'
import { boxLabel, boxSizes } from '../../lib/flavors'

/** Pilihan ukuran: Box of 4, Box of 6, Party Box 12. */
export function SizePicker({ name = 'box-size' }: { name?: string }) {
  const { size, setSize } = useBox()
  return (
    <fieldset>
      <legend className="mb-3 text-xs font-bold tracking-[0.2em] text-cocoa">UKURAN KOTAK</legend>
      <div className="grid grid-cols-3 gap-1 rounded-full border border-crust bg-surface p-1">
        {boxSizes.map((s) => (
          <label key={s} className="relative">
            <input type="radio" name={name} className="peer sr-only" checked={size === s} onChange={() => setSize(s)} />
            {size === s && (
              <motion.span
                layoutId={`${name}-pill`}
                aria-hidden="true"
                className="absolute inset-0 rounded-full bg-cta"
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              />
            )}
            <span className="relative z-10 flex min-h-11 cursor-pointer items-center justify-center rounded-full px-2 text-center text-[13px] font-bold leading-tight text-ink transition-colors peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-cta sm:text-sm">
              {boxLabel[s]}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
