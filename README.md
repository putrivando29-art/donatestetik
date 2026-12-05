# Velvet Dough · Artisanal Glazed Donuts

Website demo interaktif untuk butik donat fiktif **Velvet Dough**. Semuanya statis di sisi klien (tanpa backend) dan siap deploy ke Vercel atau Netlify.

## Stack
React 19 + Vite + TypeScript, Tailwind CSS v4, Framer Motion, GSAP ScrollTrigger, Lenis, Three.js (`@react-three/fiber`, `@react-three/drei`).

## Halaman
| Rute | Isi |
| --- | --- |
| `/` | Hero 3D + theme switcher, Crafted to Melt, Flavor Showcase (pinned), cuplikan Build Your Box |
| `/menu` | Grab a Donut: kartu tilt 4 rasa dengan catatan rasa |
| `/box` | Box Builder lengkap: Box of 4 / Box of 6 / Party Box 12, Preview Order, WhatsApp |
| `/story` | Cerita Kami |

Setiap perpindahan rute memakai transisi **Box-Fold**: dua lipatan kotak #1E120C menutup dari atas dan bawah dengan emblem bulat "VELVET DOUGH" #F4C382, lalu membuka di halaman tujuan dengan scroll kembali ke atas. Isi kotak tersimpan di `sessionStorage`, jadi tetap ada saat pindah halaman.

## Fitur
1. **Loader**: render donat berputar, cincin progres `#F4C382`, penghitung 0–100% berbasis aset yang benar-benar dimuat (gambar render, font, kesiapan 3D). Tirai naik dengan `translateY(-100%)` `power4.inOut`, lalu donat Hero jatuh memantul.
2. **Hero 3D**: environment studio (HDR lokal dari `@pmndrs/assets`), rim light sesuai tema, `ContactShadows`. Model dari `public/models/donut.glb` bila ada; jika tidak, donat prosedural (brioche dengan noise, glasir `MeshPhysicalMaterial` berclearcoat dengan tepi bergelombang dan tetesan, topping instanced per rasa). Saat scroll donat berputar 360° dan mundur, sementara permukaan lelehan SVG `#3B1F14` naik ke seksi *Crafted to Melt*. Donat bisa diseret (inersia).
3. **4 tema rasa**: Belgian Dark Melt, Raspberry Glaze, Kyoto Matcha, Salted Caramel. Latar, glasir 3D, rim light, dan CTA ikut berubah.
4. **Partikel parallax**: serpihan cokelat, stroberi kering, remah pistachio, tetesan glasir; bergerak mengikuti scroll dan mouse.
5. **Reveal**: heading muncul per baris dari balik masker, kartu dengan stagger 0.08.
6. **Kartu tilt 3D** dengan kilau dan bayangan dinamis.
7. **CTA magnetik** dengan isian cair dari bawah dan klik memantul.
8. **Kursor kustom** (titik + cincin lerp) dengan label `DRAG 3D`, `TILT`, `EXPLORE`, `ADD BOX`; mati pada `pointer: coarse`.
9. **Pinned Flavor Showcase** 01/04 sampai 04/04, **Grab a Donut** (grid 4 kolom), **Build Your Box** (4/6/12), transisi **Box-Fold** saat navigasi, footer editorial dengan tepi lelehan.

Semua animasi menghormati `prefers-reduced-motion` (Lenis, parallax, dan rotasi otomatis dimatikan).

## Perintah
```bash
npm install
npm run dev       # pengembangan
npm run lint      # oxlint
npm run build     # typecheck + build ke dist/
npm run renders   # buat ulang public/renders/*.webp dari model 3D (butuh Playwright + Chromium)
```

## Deploy
- **Vercel**: impor repo, framework Vite terdeteksi otomatis (`vercel.json` disertakan).
- **Netlify**: `netlify.toml` + `public/_redirects` sudah disiapkan.

## Environment variable
| Nama | Wajib | Keterangan |
| --- | --- | --- |
| `VITE_WA_NUMBER` | Tidak | Nomor WhatsApp admin, format internasional tanpa `+` (mis. `62812...`). Bila kosong, tombol "Pesan via WhatsApp" disembunyikan; Preview Order tetap jalan. |

Isi di Vercel/Netlify lewat pengaturan Environment Variables, lalu deploy ulang (variabel `VITE_` dibaca saat build). Lihat `.env.example`.

## Catatan kejujuran konten
Brand, rasa, dan harga bersifat ilustratif untuk demo desain. Gambar donat adalah render 3D prosedural, bukan foto produk. Tidak ada sistem pemesanan: Preview Order menampilkan ringkasan dan bisa menyalinnya, atau membuka WhatsApp bila `VITE_WA_NUMBER` diisi.
