import { useEffect } from 'react'
import { RouteLink } from '../components/ui/RouteLink'
import { usePageMeta } from '../lib/usePageMeta'

export default function NotFoundPage() {
  usePageMeta('Halaman tidak ditemukan', 'Halaman yang kamu cari tidak ada di Velvet Dough.')
  useEffect(() => {
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex'
    document.head.appendChild(meta)
    return () => meta.remove()
  }, [])
  return (
    <section className="mx-auto flex min-h-[80svh] max-w-[1440px] flex-col items-start justify-center px-5 pb-32 pt-40 md:px-20">
      <p className="text-xs font-bold tracking-[0.3em] text-cocoa">404</p>
      <h1 className="mt-3 text-[clamp(3rem,9vw,8rem)]">Donatnya sudah habis.</h1>
      <p className="mt-5 max-w-md text-cocoa">Halaman ini tidak ada. Mungkin tautannya salah ketik.</p>
      <RouteLink to="/" className="mt-8 inline-flex min-h-12 items-center rounded-full bg-cta px-6 font-bold text-white hover:bg-cta-hover">
        Kembali ke Beranda
      </RouteLink>
    </section>
  )
}
