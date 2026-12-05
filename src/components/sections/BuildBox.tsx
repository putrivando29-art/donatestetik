import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useState } from 'react'
import { useBox } from '../../lib/box'
import { boxSizes, flavorById, flavors, formatIDR, renderSrc } from '../../lib/flavors'
import { LineReveal } from '../ui/LineReveal'
import { MagneticButton } from '../ui/MagneticButton'

const cols: Record<number, string> = { 4: 'grid-cols-2', 6: 'grid-cols-3', 12: 'grid-cols-4' }

/** Build Your Box: pilih ukuran 4/6/12, isi slot, lihat total. */
export function BuildBox() {
  const { size, items, total, isFull, setSize, add, removeAt, clear, announcement } = useBox()
  const [copied, setCopied] = useState(false)
  const slots = Array.from({ length: size }, (_, i) => items[i])

  const summary = () => {
    const counts = flavors
      .map((f) => ({ f, n: items.filter((x) => x === f.id).length }))
      .filter((x) => x.n > 0)
      .map((x) => `${x.n}x ${x.f.name}`)
    return `Velvet Dough, box isi ${size}: ${counts.join(', ')}. Total ${formatIDR(total)}.`
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(summary())
      setCopied(true)
      setTimeout(() => setCopied(false), 2400)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section id="box" aria-labelledby="box-title" className="relative mx-auto max-w-[1440px] px-5 pb-40 pt-8 md:px-20 md:pb-56">
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-5">
        <div className="lg:col-span-5">
          <p className="text-xs font-bold tracking-[0.3em] text-cocoa">KOTAK HADIAH</p>
          <LineReveal id="box-title" lines={['Build', 'Your Box']} className="mt-3 text-[clamp(2.75rem,7vw,6rem)]" />
          <p className="mt-5 max-w-md text-cocoa">Pilih ukuran, lalu isi slotnya dengan rasa favoritmu. Klik donat di dalam box untuk mengeluarkannya.</p>

          <fieldset className="mt-8">
            <legend className="mb-3 text-xs font-bold tracking-[0.2em] text-cocoa">UKURAN BOX</legend>
            <div className="inline-flex rounded-full border border-crust bg-surface p-1">
              {boxSizes.map((s) => (
                <label key={s} className="relative">
                  <input type="radio" name="box-size" className="peer sr-only" checked={size === s} onChange={() => setSize(s)} />
                  <span className="relative z-10 flex min-h-11 min-w-16 cursor-pointer items-center justify-center rounded-full px-4 text-sm font-bold text-ink transition-colors peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-cta">
                    {s} pcs
                  </span>
                  {size === s && (
                    <motion.span layoutId="box-size-pill" aria-hidden="true" className="absolute inset-0 rounded-full bg-cta" transition={{ type: 'spring', stiffness: 420, damping: 32 }} />
                  )}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="mt-8">
            <p className="mb-3 text-xs font-bold tracking-[0.2em] text-cocoa">TAMBAH RASA</p>
            <ul className="grid grid-cols-2 gap-2">
              {flavors.map((f) => (
                <li key={f.id}>
                  <button
                    type="button"
                    data-cursor="ADD BOX"
                    disabled={isFull}
                    onClick={() => add(f.id)}
                    className="flex min-h-14 w-full items-center gap-3 rounded-2xl border border-crust bg-surface p-2 pr-3 text-left text-sm font-semibold transition-[transform,border-color] hover:border-ink active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <img src={renderSrc(f.id, 'top')} alt="" width={40} height={40} className="size-10" />
                    <span className="flex-1 leading-tight">
                      {f.short}
                      <span className="block text-xs font-normal text-cocoa">{formatIDR(f.price)}</span>
                    </span>
                    <span aria-hidden="true" className="text-lg">+</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="lg:col-span-6 lg:col-start-7">
          <div className="rounded-[32px] border border-crust bg-[#E5D4C3] p-3 shadow-[0_40px_80px_-40px_rgba(59,31,20,0.5)] md:p-5">
            <div className="flex items-center justify-between px-2 pb-3 md:pb-4">
              <span className="font-display text-xl">Velvet Dough</span>
              <span className="text-sm font-bold tabular-nums text-cocoa">
                {items.length}/{size}
              </span>
            </div>
            <ul className={`grid gap-2 rounded-[24px] bg-hero-choco p-2 md:gap-3 md:p-4 ${cols[size]}`} aria-label={`Isi box, ${items.length} dari ${size}`}>
              {slots.map((id, i) => (
                <li key={i} className="relative aspect-square rounded-full bg-canvas shadow-[inset_0_4px_12px_rgba(59,31,20,0.18)]">
                  <AnimatePresence>
                    {id && (
                      <motion.button
                        key={`${id}-${i}`}
                        type="button"
                        onClick={() => removeAt(i)}
                        className="group absolute inset-0 rounded-full"
                        initial={{ y: -60, opacity: 0, scale: 0.6 }}
                        animate={{ y: 0, opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.5 }}
                        transition={{ type: 'spring', stiffness: 380, damping: 20 }}
                      >
                        <img src={renderSrc(id, 'top')} alt="" className="size-full object-contain" />
                        <span className="sr-only">Keluarkan {flavorById[id].name} dari slot {i + 1}</span>
                        <span aria-hidden="true" className="absolute right-0 top-0 grid size-6 place-items-center rounded-full bg-ink text-on-dark opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                          <X size={14} />
                        </span>
                      </motion.button>
                    )}
                  </AnimatePresence>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-[28px] border border-crust bg-surface p-5">
            <div>
              <p className="text-sm text-cocoa">Total</p>
              <p className="font-display text-3xl tabular-nums">{formatIDR(total)}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={clear}
                disabled={items.length === 0}
                className="min-h-11 rounded-full px-4 text-sm font-bold text-ink underline decoration-2 underline-offset-4 disabled:opacity-50"
              >
                Kosongkan
              </button>
              <MagneticButton variant="choco" cursor="ADD BOX" disabled={items.length === 0} onClick={copy}>
                {copied ? 'Ringkasan tersalin' : 'Salin ringkasan pesanan'}
              </MagneticButton>
            </div>
          </div>
          <p className="mt-3 text-sm text-cocoa">Situs demo: harga ilustratif dan belum terhubung ke sistem pemesanan.</p>
          <p className="sr-only" aria-live="polite">
            {announcement}
            {copied ? ' Ringkasan pesanan disalin.' : ''}
          </p>
        </div>
      </div>
    </section>
  )
}
