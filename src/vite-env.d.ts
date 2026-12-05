/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Nomor WhatsApp admin dalam format internasional tanpa "+", mis. 6281234567890. Opsional. */
  readonly VITE_WA_NUMBER?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
