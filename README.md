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

## Performa & aksesibilitas gerak
- **Tingkat render Hero** (`src/lib/perf.ts`):
  - `high` (layar ≥ 768px): DPR maksimal 2, geometri penuh, bayangan 512px.
  - `lite` (layar < 768px): DPR maksimal 1.5, geometri dan bayangan lebih ringan, separuh partikel tanpa blur.
  - `static` (tanpa WebGL, `prefers-reduced-motion: reduce`, Save-Data, atau memori perangkat ≤ 2 GB): gambar render statis. Chunk Three.js tidak diunduh sama sekali.
- Kanvas berhenti merender (`frameloop="never"`) saat Hero di luar viewport. Loop mouse partikel juga berhenti saat tidak terlihat.
- Semua ScrollTrigger dibuat di dalam `gsap.context()` dan dibersihkan dengan `ctx.revert()` saat komponen unmount. Pada audit 7 kali pindah halaman, jumlah trigger stabil (Beranda 18, Menu 0, Box 0, Cerita 6), satu pin-spacer, tanpa kanvas tertinggal.
- Three.js, R3F, dan HDR dipisah ke chunk lazy (`three-core`, `r3f`, `hdri`) yang hanya dimuat Hero. Halaman pertama memuat sekitar 205 kB gzip JavaScript.
- `prefers-reduced-motion: reduce`: Lenis, parallax, kursor lerp, tilt, CTA magnetik, putaran donat, dan donat 3D dimatikan atau diganti versi statis. Loader memudar, bukan menggeser.

## Perintah
```bash
npm install
npm run dev       # pengembangan
npm run lint      # oxlint
npm run build     # typecheck + build ke dist/
npm run renders   # buat ulang public/renders/*.webp dari model 3D (butuh Playwright + Chromium)
```

## Deploy
- **Netlify**: `netlify.toml` + `public/_redirects` (`/* /index.html 200`) sudah disiapkan.
- **Vercel**: impor repo, framework Vite terdeteksi otomatis. `vercel.json` me-rewrite semua rute ke `/index.html`; file statis (`/renders`, `/draco`, `/models`) tetap dilayani lebih dulu.

## Environment variable
| Nama | Wajib | Keterangan |
| --- | --- | --- |
| `VITE_WA_NUMBER` | Tidak | Nomor WhatsApp admin, format internasional tanpa `+` (mis. `62812...`). Bila kosong, tombol "Pesan via WhatsApp" disembunyikan; Preview Order tetap jalan. |

Isi di Vercel/Netlify lewat pengaturan Environment Variables, lalu deploy ulang (variabel `VITE_` dibaca saat build). Lihat `.env.example`.

## Upgrade ke model 3D realistis (`public/models/donut.glb`)
Hero otomatis memakai `public/models/donut.glb` bila file itu ada. Pengecekan memakai magic bytes `glTF`, jadi fallback SPA tidak salah terbaca. Tanpa file, Hero memakai donat prosedural.

**Syarat model**
- Format **GLB** (glTF binary), satu donat di tengah scene. Ukuran dan posisi dinormalisasi otomatis (lebar sekitar 2.9 unit, berpusat di origin).
- Beri nama material (atau mesh) glasir yang mengandung `Glaze`, `Icing`, `Frosting`, atau `Glasir`. Material ini diwarnai ulang mengikuti 4 preset rasa, jadi theme switcher tetap bekerja. Bagian lain (adonan, topping) memakai warna aslinya.
- Target **< 3 MB** setelah kompresi. Decoder Draco sudah disajikan lokal dari `public/draco/` (tanpa CDN).

**Dari Blender**
1. Pastikan skala sudah di-apply (Object > Apply > All Transforms), dan material memakai Principled BSDF. Tekstur procedural/node rumit tidak ikut terekspor; *bake* dulu ke gambar (Base Color, Roughness, Normal) maksimal 2048 px.
2. File > Export > glTF 2.0 (.glb/.gltf). Pilih Format **glTF Binary (.glb)**, aktifkan *Apply Modifiers*, matikan kamera/lampu bila tidak perlu.
3. Opsi *Compression* (Draco) di dialog ekspor boleh dicentang, atau kompres di langkah 5.

**Dari Spline**
4. Export > pilih format **GLB/GLTF**, lalu unduh `.glb`. Material Spline tertentu (mis. efek shader khusus) bisa berbeda di Three.js, jadi cek hasilnya setelah dipasang.

**Kompres & pasang**
5. Kompres dengan [glTF Transform](https://gltf-transform.dev/) (diuji di proyek ini dengan versi 4.5.1):
   ```bash
   npx @gltf-transform/cli optimize donut-export.glb donut.glb --compress draco --texture-compress webp --texture-size 2048
   ```
   Pada uji coba, model donat 2.37 MB menjadi 126 KB.
6. Salin ke `public/models/donut.glb`, jalankan `npm run dev`, lalu cek Hero (warna glasir harus berganti saat memilih rasa).
7. Opsional: `npm run renders` untuk memperbarui gambar di kartu/box. Script render memakai `DonutModel` yang sama, termasuk GLB bila ada.

Rujukan: manual glTF Blender (https://docs.blender.org/manual/en/latest/addons/import_export/scene_gltf2.html) dan dokumentasi CLI glTF Transform (https://gltf-transform.dev/cli). Langkah Spline ditulis dari pengetahuan umum dan belum diverifikasi di sesi ini karena situs dokumentasinya tidak bisa diakses.

## Catatan kejujuran konten
Brand, rasa, dan harga bersifat ilustratif untuk demo desain. Gambar donat adalah render 3D prosedural, bukan foto produk. Tidak ada sistem pemesanan: Preview Order menampilkan ringkasan dan bisa menyalinnya, atau membuka WhatsApp bila `VITE_WA_NUMBER` diisi.
