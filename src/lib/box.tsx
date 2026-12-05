import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { boxLabel, boxSizes, flavorById, type BoxSize, type FlavorId } from './flavors'

const KEY = 'velvet-dough-box'

/** Isi box disimpan di sessionStorage browser (tanpa akun, tanpa server). */
function restore(): { size: BoxSize; items: FlavorId[] } {
  try {
    const raw = JSON.parse(sessionStorage.getItem(KEY) ?? 'null')
    const size = boxSizes.find((s) => s === raw?.size) ?? 6
    const items = Array.isArray(raw?.items) ? raw.items.filter((x: string) => x in flavorById).slice(0, size) : []
    return { size, items }
  } catch {
    return { size: 6, items: [] }
  }
}


interface BoxCtx {
  size: BoxSize
  items: FlavorId[]
  total: number
  isFull: boolean
  announcement: string
  setSize: (s: BoxSize) => void
  add: (id: FlavorId) => boolean
  removeAt: (i: number) => void
  clear: () => void
}

const Ctx = createContext<BoxCtx | null>(null)

export function BoxProvider({ children }: { children: ReactNode }) {
  const [initial] = useState(restore)
  const [size, setSizeState] = useState<BoxSize>(initial.size)
  const [items, setItems] = useState<FlavorId[]>(initial.items)
  useEffect(() => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify({ size, items }))
    } catch {
      /* mode privat: abaikan */
    }
  }, [size, items])
  const [announcement, setAnnouncement] = useState('')

  const setSize = useCallback((s: BoxSize) => {
    setSizeState(s)
    setItems((prev) => prev.slice(0, s))
    setAnnouncement(`${boxLabel[s]} dipilih.`)
  }, [])

  const add = useCallback(
    (id: FlavorId) => {
      if (items.length >= size) {
        setAnnouncement(`${boxLabel[size]} sudah penuh.`)
        return false
      }
      setItems([...items, id])
      setAnnouncement(`${flavorById[id].name} ditambahkan. ${items.length + 1} dari ${size}.`)
      return true
    },
    [items, size],
  )

  const removeAt = useCallback(
    (i: number) => {
      const id = items[i]
      setItems(items.filter((_, j) => j !== i))
      if (id) setAnnouncement(`${flavorById[id].name} dikeluarkan dari box.`)
    },
    [items],
  )

  const clear = useCallback(() => {
    setItems([])
    setAnnouncement('Box dikosongkan.')
  }, [])

  const value = useMemo<BoxCtx>(
    () => ({
      size,
      items,
      total: items.reduce((n, id) => n + flavorById[id].price, 0),
      isFull: items.length >= size,
      announcement,
      setSize,
      add,
      removeAt,
      clear,
    }),
    [size, items, announcement, setSize, add, removeAt, clear],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// oxlint-disable-next-line react/only-export-components
export function useBox() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useBox di luar BoxProvider')
  return v
}
