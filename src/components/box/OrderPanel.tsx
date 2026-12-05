import { MessageCircle, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { useBox } from '../../lib/box'
import { boxLabel, formatIDR, renderSrc } from '../../lib/flavors'
import { summarize } from '../../lib/order'
import { waHref } from '../../lib/whatsapp'
import { MagneticButton } from '../ui/MagneticButton'

/** Ringkasan: slot terisi, total harga dummy, Preview Order (dialog) & tombol WhatsApp. */
export function OrderPanel() {
  const { size, items, total, clear, announcement } = useBox()
  const dialog = useRef<HTMLDialogElement>(null)
  const [copied, setCopied] = useState(false)
  const order = summarize(size, items)
  const wa = waHref(order.text)
  const empty = items.length === 0
  const remaining = size - items.length

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(order.text)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2400)
    } catch {
      setCopied(false)
    }
  }

  const waButton = (full = false) =>
    wa && (
      <a
        href={wa}
        target="_blank"
        rel="noopener noreferrer"
        data-cursor="EXPLORE"
        aria-disabled={empty}
        onClick={(e) => empty && e.preventDefault()}
        className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-ink px-5 text-[15px] font-bold text-ink transition-transform active:scale-95 aria-disabled:opacity-50 ${full ? 'w-full' : ''}`}
      >
        <MessageCircle size={18} aria-hidden="true" />
        Pesan via WhatsApp
      </a>
    )

  return (
    <div className="rounded-[28px] border border-crust bg-surface p-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-cocoa">
            <span className="font-bold tabular-nums text-ink">
              {items.length}/{size}
            </span>{' '}
            slot terisi{remaining > 0 && !empty ? `, sisa ${remaining}` : ''}
          </p>
          <p className="mt-1 font-display text-3xl tabular-nums">{formatIDR(total)}</p>
        </div>
        <button
          type="button"
          onClick={clear}
          disabled={empty}
          className="min-h-11 rounded-full px-2 text-sm font-bold text-ink underline decoration-2 underline-offset-4 disabled:opacity-50"
        >
          Kosongkan
        </button>
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        <MagneticButton variant="choco" cursor="EXPLORE" disabled={empty} onClick={() => dialog.current?.showModal()}>
          Preview Order
        </MagneticButton>
        {waButton()}
      </div>
      <p className="mt-3 text-sm text-cocoa">Harga dummy untuk demo. Tidak perlu akun atau login.</p>
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>

      <dialog
        ref={dialog}
        aria-labelledby="order-title"
        onClick={(e) => e.target === dialog.current && dialog.current?.close()}
        className="m-auto w-[min(92vw,480px)] rounded-[28px] border border-crust bg-canvas p-0 text-ink backdrop:bg-dark/70"
      >
        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold tracking-[0.2em] text-cocoa">PREVIEW ORDER</p>
              <h2 id="order-title" className="mt-2 text-3xl">
                {boxLabel[size]}
              </h2>
            </div>
            <button type="button" onClick={() => dialog.current?.close()} className="grid size-11 place-items-center rounded-full border border-crust bg-surface" aria-label="Tutup preview">
              <X size={20} />
            </button>
          </div>
          <ul className="mt-5 divide-y divide-crust rounded-2xl border border-crust bg-surface">
            {order.lines.map(({ f, n }) => (
              <li key={f.id} className="flex items-center gap-3 p-3">
                <img src={renderSrc(f.id, 'top')} alt="" width={44} height={44} className="size-11" />
                <span className="flex-1 font-semibold">
                  {n}x {f.name}
                </span>
                <span className="tabular-nums text-cocoa">{formatIDR(n * f.price)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-cocoa">
              Total {items.length} donat{remaining > 0 ? ` (${remaining} slot kosong)` : ''}
            </span>
            <span className="font-display text-3xl tabular-nums">{formatIDR(order.total)}</span>
          </div>
          <div className="mt-6 grid gap-3">
            {waButton(true)}
            <button
              type="button"
              onClick={copy}
              className="min-h-12 rounded-full bg-cta px-5 font-bold text-white transition-colors hover:bg-cta-hover"
            >
              {copied ? 'Ringkasan tersalin' : 'Salin ringkasan pesanan'}
            </button>
          </div>
          {!wa && <p className="mt-4 text-sm text-cocoa">Pemesanan lewat WhatsApp belum diaktifkan untuk situs demo ini.</p>}
          <p className="sr-only" aria-live="polite">
            {copied ? 'Ringkasan pesanan disalin.' : ''}
          </p>
        </div>
      </dialog>
    </div>
  )
}
