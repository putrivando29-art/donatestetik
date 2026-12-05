const number = (import.meta.env.VITE_WA_NUMBER ?? '').replace(/\D/g, '')

/** true bila VITE_WA_NUMBER diisi. Tanpa nomor, tombol WhatsApp tidak ditampilkan (tidak ada nomor karangan). */
export const hasWhatsApp = number.length >= 8

export function waHref(text: string): string | null {
  return hasWhatsApp ? `https://wa.me/${number}?text=${encodeURIComponent(text)}` : null
}
