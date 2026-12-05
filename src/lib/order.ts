import { boxLabel, flavorById, flavors, formatIDR, type BoxSize, type FlavorId } from './flavors'

/** Ringkasan pesanan untuk Preview Order & pesan WhatsApp. */
export function summarize(size: BoxSize, items: FlavorId[]) {
  const lines = flavors
    .map((f) => ({ f, n: items.filter((x) => x === f.id).length }))
    .filter((x) => x.n > 0)
  const total = items.reduce((n, id) => n + flavorById[id].price, 0)
  return { lines, total, text: `Hi Velvet Dough, I would like to order a ${boxLabel[size]}:\n${lines.map((l) => `- ${l.n}x ${l.f.name} (${formatIDR(l.f.price)})`).join('\n')}\nTotal: ${formatIDR(total)}` }
}
