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

## 2. Preset 4 Tema Rasa (untuk Hero Switcher & Pinned Showcase)
- chocolate: heroBg="#F2DFCE", melt="#3B1F14", cta="#6B2F1A", text="#1E120C", glaze3d="#3B1F14", light="#F4C382"
- berry:     heroBg="#FADFE6", melt="#D95376", cta="#B2284B", text="#1E120C", glaze3d="#D95376", light="#FFB3C6"
- matcha:    heroBg="#E2F0E4", melt="#4F7D55", cta="#2D5A36", text="#162B1B", glaze3d="#4F7D55", light="#B7DFBA"
- caramel:   heroBg="#FAE8D2", melt="#C67229", cta="#9E4B0C", text="#1E120C", glaze3d="#C67229", light="#F7C98B"

## 3. Aturan Realisme & Larangan
- DILARANG menggunakan `#000000`, abu-abu dingin (`slate-*`, `gray-*`), warna neon, atau gradien pelangi.
- DILARANG menaruh teks putih di atas `#F4C382`, `#FAF3EB`, atau background pastel Hero.
- Material 3D Three.js:
  * Adonan brioche: `#D89A5B`, `roughness: 0.78`, `metalness: 0.02`, procedural canvas bump/noise halus.
  * Glasir: warna `glaze3d` (default `#3B1F14`), `MeshPhysicalMaterial` `roughness: 0.14`, `clearcoat: 1.0`, `clearcoatRoughness: 0.08`, pencahayaan studio + `ContactShadows` lembut.
- Proyek 100% statis/client-side, siap deploy Vercel & Netlify.

## 4. Catatan implementasi (keputusan yang mengikat)
- Lingkungan studio dimuat dari `@pmndrs/assets/hdri/studio.exr` (dibundel lokal) lewat `<Environment files=... />`,
  bukan `preset="studio"` yang mengunduh HDR dari CDN saat runtime. Hasil pencahayaan setara, tanpa ketergantungan jaringan.
- Seksi "Crafted to Melt" selalu `--melt-choco` (#3B1F14) agar teks `--text-on-dark` selalu lulus kontras.
  Kurva lelehan Hero punya dua lapis: lapis depan #3B1F14 (menyambung ke seksi tersebut) dan lapis glasir di belakangnya
  yang memakai `melt` preset aktif. Tema mengubah latar Hero, lapis glasir SVG, glasir 3D, cahaya rim, dan CTA.
- Perubahan warna tema dilakukan lewat crossfade opacity antar-lapisan (latar, kurva SVG, CTA) dan lerp warna di Three.js.
- Rute: `/` Beranda, `/menu`, `/box`, `/story`. Semua perpindahan rute lewat `RouteLink`/`useFold().go()` agar tirai Box-Fold
  berjalan; posisi scroll selalu kembali ke atas (`history.scrollRestoration = 'manual'`).
- WhatsApp hanya aktif bila `VITE_WA_NUMBER` diisi. Jangan menaruh nomor default di kode.
- Gambar donat di kartu/showcase/box adalah render dari `DonutModel` yang sama (`public/renders/`), bukan foto.
  Buat ulang dengan `npm run renders` setelah mengubah model.
- Semua animasi wajib menghormati `prefers-reduced-motion`; kursor kustom mati pada `pointer: coarse`.
- Selesai = `npm run lint` dan `npm run build` lulus.
