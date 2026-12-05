/** Registri tugas pemuatan untuk Loader (gambar render, font, kesiapan 3D). */
type Listener = (p: number) => void

const tasks = new Map<string, boolean>()
const listeners = new Set<Listener>()

function emit() {
  const total = tasks.size || 1
  const done = [...tasks.values()].filter(Boolean).length
  listeners.forEach((l) => l(done / total))
}

export function registerTask(name: string) {
  if (!tasks.has(name)) tasks.set(name, false)
  emit()
}

export function completeTask(name: string) {
  tasks.set(name, true)
  emit()
}

export function onProgress(l: Listener) {
  listeners.add(l)
  emit()
  return () => {
    listeners.delete(l)
  }
}
