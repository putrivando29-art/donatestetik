# CLAUDE.md - Visual, Color & Realism Contract (VELVET DOUGH)

## 1. Strict Color Tokens (WAJIB dipakai di `src/index.css` & Three.js)
:root {
  --bg-canvas: #FAF3EB;        /* Brioche Cream - latar utama 60% */
  --bg-surface: #FFFFFF;       /* Kartu produk & panel bersih */
  --bg-hero-choco: #F2DFCE;    /* Hero default Belgian Dark Melt */
  --bg-dark: #1E120C;          /* Loader, Box-Fold Curtain, Footer */
  --melt-choco: #3B1F14;       /* Lelehan cokelat pekat glossy */
  --border-crust: #E5D4C3;     /* Garis 1px halus */

  --text-primary: #1E120C;     /* Kontras 16.64:1 di atas #FAF3EB */
  --text-secondary: #5A4035;   /* Kontras 8.60:1 di atas #FAF3EB */
  --text-on-dark: #FAF3EB;     /* Teks di atas #1E120C dan #3B1F14 */

  --cta-choco: #6B2F1A;        /* CTA utama (wajib teks #FFFFFF, 10.26:1) */
  --cta-choco-hover: #4E2010;  /* Hover CTA utama (13.65:1) */
  --accent-gold: #F4C382;      /* Highlight di latar gelap #1E120C (11.31:1) */
  --accent-berry: #B2284B;     /* CTA tema Raspberry (teks #FFFFFF, 6.37:1) */
  --accent-matcha: #2D5A36;    /* CTA tema Matcha (teks #FFFFFF, 7.99:1) */
  --accent-caramel: #9E4B0C;   /* CTA tema Caramel (teks #FFFFFF, 6.06:1) */
}

## 2. Preset 4 Tema Rasa (src/lib/flavors.ts, sumber tunggal)
| Rasa | heroBg | cta | glaze/melt | meltText | meltBorder | topping |
| --- | --- | --- | --- | --- | --- | --- |
| chocolate | #F2DFCE | #6B2F1A | #3B1F14 | #FAF3EB | rgba(250,243,235,0.18) | shavings + remah emas |
| berry | #FADFE6 | #B2284B | #F48FB1 | #2B0D18 | rgba(43,13,24,0.16) | sprinkles |
| matcha | #E2F0E4 | #2D5A36 | #78B071 | #102412 | rgba(16,36,18,0.16) | pistachio |
| caramel | #FAE8D2 | #9E4B0C | #E0913E | #241306 | rgba(36,19,6,0.16) | biscoff + garam |

Kontras meltText di atas warna melt: 13.71 / 8.02 / 6.43 / 7.08 (semua >= 4.5:1).

## 3. Aturan Realisme & Larangan
- DILARANG menggunakan `#000000`, abu-abu dingin (`slate-*`, `gray-*`), warna neon, atau gradien pelangi.
- DILARANG menaruh teks putih di atas `#F4C382`, `#FAF3EB`, atau background pastel Hero.
- Material 3D Three.js:
  * Adonan brioche: `#D89A5B`, `roughness: 0.76`, pita goreng pucat `#ECC89B`, procedural canvas bump/noise halus.
  * Glasir: warna `glaze3d` preset aktif, `MeshPhysicalMaterial` `roughness: 0.12`, `clearcoat: 1`, `clearcoatRoughness: 0.06`, `reflectivity: 0.9`, HDR city lokal + `ContactShadows` (opacity 0.35, blur 2.4).
- Proyek 100% statis/client-side, siap deploy Vercel & Netlify.

## 4. Catatan implementasi (keputusan yang mengikat)
- `FlavorThemeProvider` (src/lib/theme.tsx) menyuntikkan `--active-melt-color`, `--active-melt-text`, `--active-melt-border`
  ke `:root`. Tirai luberan Hero, latar & teks "Crafted to Melt", dan tetesan di bawahnya WAJIB memakai var ini.
  DILARANG meng-hardcode `#3B1F14` di komponen lelehan atau seksi kedua.
- Material 3D mengikuti spesifikasi terbaru pengguna: brioche `#D89A5B` roughness 0.76, glasir roughness 0.12,
  clearcoat 1, clearcoatRoughness 0.06, reflectivity 0.9.
- Lingkungan cahaya dari `@pmndrs/assets/hdri/city.exr` (dibundel lokal) lewat `<Environment files=... />`,
  bukan `preset="city"` yang mengunduh HDR dari CDN saat runtime.
- Hero = `HeroThrowSplatSection` 300vh (lempar -> splat -> meluber -> rewind), satu ScrollTrigger scrub 0.5 yang hanya
  menulis progres; semua layer (DOM & 3D) murni fungsi p dari `src/lib/throwSplat.ts`. DILARANG state satu arah (onEnter, hasSplatted).
- Brioche, glasir, tetesan, dan SEMUA topping wajib berada di satu `masterDonutGroup`; rotasi/drag hanya pada grup itu.
- Kursor: titik 6px + cincin 28px; label hanya `DRAG` (kanvas 3D) atau `VIEW` (foto kartu). Tidak ada label lain.
- Rute: `/` Beranda, `/menu`, `/box`, `/story`. Semua perpindahan rute lewat `RouteLink`/`useFold().go()` agar tirai Box-Fold
  berjalan; posisi scroll selalu kembali ke atas (`history.scrollRestoration = 'manual'`).
- WhatsApp hanya aktif bila `VITE_WA_NUMBER` diisi. Jangan menaruh nomor default di kode.
- Gambar donat di kartu/box/loader adalah render dari `DonutCanvas3D` yang sama (`public/renders/`), bukan foto.
  Buat ulang dengan `npm run renders` setelah mengubah model.
- Semua animasi wajib menghormati `prefers-reduced-motion`; kursor kustom mati pada `pointer: coarse`.
- Selesai = `npm run lint` dan `npm run build` lulus.
