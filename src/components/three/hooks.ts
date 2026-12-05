import { useFrame } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'

const GLB_URL = '/models/donut.glb'

/**
 * Cek /models/donut.glb. Fallback SPA di Vercel/Netlify mengembalikan index.html berstatus 200,
 * jadi yang dicek adalah magic bytes "glTF".
 */
let glbProbe: Promise<string | null> | null = null
function probeGlb(): Promise<string | null> {
  glbProbe ??= fetch(GLB_URL)
    .then(async (res) => {
      if (!res.ok) return null
      const buf = await res.arrayBuffer()
      const magic = String.fromCharCode(...new Uint8Array(buf, 0, Math.min(4, buf.byteLength)))
      if (magic !== 'glTF') return null
      return URL.createObjectURL(new Blob([buf], { type: 'model/gltf-binary' }))
    })
    .catch(() => null)
  return glbProbe
}

/** undefined = sedang dicek, null = tidak ada GLB (pakai donat prosedural), string = URL blob GLB. */
export function useGlbModel() {
  const [glb, setGlb] = useState<string | null | undefined>(undefined)
  useEffect(() => {
    let alive = true
    probeGlb().then((url) => alive && setGlb(url))
    return () => {
      alive = false
    }
  }, [])
  return glb
}

/** Panggil sekali pada frame pertama yang benar-benar dirender. */
export function useFirstFrame(cb?: () => void) {
  const fired = useRef(false)
  useFrame(() => {
    if (!fired.current && cb) {
      fired.current = true
      cb()
    }
  })
}
