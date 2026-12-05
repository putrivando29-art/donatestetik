import { motion } from 'framer-motion'
import { useBox } from '../../lib/box'
import { flavors, formatIDR, renderSrc } from '../../lib/flavors'
import { rise, stagger } from '../../lib/variants'
import { LineReveal } from '../ui/LineReveal'
import { TiltCard } from '../ui/TiltCard'

/** "Grab a Donut": grid 4 kolom kartu tilt. */
export function FlavorGrid({ asPage = false }: { asPage?: boolean }) {
  const { add, isFull, items } = useBox()
  return (
    <section id="grab" aria-labelledby="grab-title" className={`relative mx-auto max-w-[1440px] px-5 md:px-20 ${asPage ? 'pb-24 pt-32 md:pb-32 md:pt-44' : 'py-24 md:py-32'}`}>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="text-xs font-bold tracking-[0.3em] text-cocoa">MENU</p>
          <LineReveal as={asPage ? 'h1' : 'h2'} play={asPage ? true : undefined} delay={asPage ? 0.45 : 0} id="grab-title" lines={['Grab a Donut']} className="mt-3 text-[clamp(2.75rem,8vw,7rem)]" />
        </div>
        <p className="max-w-sm text-cocoa">Setiap donat dibuat dari adonan brioche yang sama. Yang membedakan hanya glasir dan taburannya.</p>
      </div>
      <motion.ul
        variants={stagger}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.15 }}
        className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
      >
        {flavors.map((f) => {
          const count = items.filter((x) => x === f.id).length
          return (
            <motion.li key={f.id} variants={rise}>
              <TiltCard className="h-full">
                <article className="flex h-full flex-col">
                  <div className="relative aspect-square" style={{ background: f.heroBg }}>
                    <img
                      src={renderSrc(f.id, 'angle')}
                      alt={`Donat ${f.name}`}
                      width={900}
                      height={900}
                      loading="lazy"
                      className="absolute inset-0 size-full object-contain p-3 [transform:translateZ(40px)]"
                    />
                    <span className="absolute left-4 top-4 font-display text-lg">{f.index}</span>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h2 className="text-2xl">{f.name}</h2>
                    <p className="mt-2 flex-1 text-[15px] text-cocoa">{f.note}</p>
                    <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Catatan rasa">
                      {f.notes.map((n) => (
                        <li key={n} className="rounded-full bg-canvas px-2.5 py-1 text-xs font-semibold text-cocoa">
                          {n}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-5 flex items-center justify-between gap-3">
                      <span className="font-display text-xl">{formatIDR(f.price)}</span>
                      <button
                        type="button"
                        data-cursor="ADD BOX"
                        disabled={isFull}
                        onClick={() => add(f.id)}
                        className="inline-flex min-h-11 items-center gap-2 rounded-full bg-cta px-4 text-sm font-bold text-white transition-[transform,background-color] hover:bg-cta-hover active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Tambah
                        {count > 0 && (
                          <span className="rounded-full bg-white/20 px-1.5 text-xs tabular-nums">
                            <span className="sr-only">, sudah </span>
                            {count}
                          </span>
                        )}
                        <span className="sr-only"> {f.name} ke box</span>
                      </button>
                    </div>
                  </div>
                </article>
              </TiltCard>
            </motion.li>
          )
        })}
      </motion.ul>
    </section>
  )
}
