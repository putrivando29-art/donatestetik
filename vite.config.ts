import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    target: 'es2022',
    // Batas 800 kB: hanya chunk three-core (pustaka Three.js, tidak bisa di-tree-shake karena R3F
    // mengimpor `* as THREE`) yang melewati 500 kB. Chunk itu dimuat lazy oleh Hero tier high/lite,
    // tidak pernah di halaman lain maupun mode statis (reduced-motion / Save-Data / tanpa WebGL).
    chunkSizeWarningLimit: 800,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'hdri', test: /@pmndrs[\\/]assets/, priority: 50 },
            { name: 'three-core', test: /node_modules[\\/]three[\\/]/, priority: 40 },
            { name: 'r3f', test: /node_modules[\\/](@react-three|three-stdlib|three-mesh-bvh|troika|zustand|its-fine|suspend-react|react-reconciler|@monogrid|camera-controls|maath|stats)/, priority: 30 },
            { name: 'scroll', test: /node_modules[\\/](gsap|lenis)[\\/]/, priority: 20 },
            { name: 'motion', test: /node_modules[\\/](framer-motion|motion-dom|motion-utils)[\\/]/, priority: 20 },
            { name: 'react', test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler|use-sync-external-store)[\\/]/, priority: 60 },
          ],
        },
      },
    },
  },
})
