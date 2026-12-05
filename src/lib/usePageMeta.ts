import { useEffect } from 'react'

/** Judul & deskripsi per halaman (SPA). */
export function usePageMeta(title: string, description: string) {
  useEffect(() => {
    document.title = title === 'Velvet Dough' ? 'Velvet Dough · Artisanal Glazed Donuts' : `${title} · Velvet Dough`
    document.querySelector('meta[name="description"]')?.setAttribute('content', description)
  }, [title, description])
}
