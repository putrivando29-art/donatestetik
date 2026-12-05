import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { flavorById, type BoxSize, type FlavorId } from './flavors'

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
  const [size, setSizeState] = useState<BoxSize>(6)
  const [items, setItems] = useState<FlavorId[]>([])
  const [announcement, setAnnouncement] = useState('')

  const setSize = useCallback((s: BoxSize) => {
    setSizeState(s)
    setItems((prev) => prev.slice(0, s))
    setAnnouncement(`Box isi ${s} dipilih.`)
  }, [])

  const add = useCallback(
    (id: FlavorId) => {
      if (items.length >= size) {
        setAnnouncement(`Box isi ${size} sudah penuh.`)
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

// eslint-disable-next-line react/only-export-components
export function useBox() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useBox di luar BoxProvider')
  return v
}
