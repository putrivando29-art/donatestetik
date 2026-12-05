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
1. **Loader** (minimal 1.8 detik): donat berputar di atas `#1E120C`, cincin progres `#F4C382`, penghitung `00%` sampai `100%` berbasis aset yang benar-benar dimuat (gambar render, font, frame pertama kanvas 3D). Tirai bertepi gelombang leleh naik dengan `power4.inOut`, lalu donat Hero jatuh memantul.
2. **FlavorThemeContext** (`src/lib/theme.tsx`): `activeFlavor` global yang menyuntikkan CSS variables ke `:root` (`--hero-*`, `--active-melt-color`, `--active-melt-text`, `--active-melt-border`). Tirai luberan, latar dan teks *Crafted to Melt*, serta tetesan di bawahnya membaca variabel ini, jadi tidak ada warna lelehan yang di-hardcode.
3. **`<DonutCanvas3D />`** (WebGL, `@react-three/fiber` + `drei`): brioche `TorusGeometry(64, 128)` dengan displacement organik dan pita goreng pucat `#ECC89B`; glasir tebal bertepi bergelombang dengan 9 tetesan (`MeshPhysicalMaterial`, roughness 0.12, clearcoat 1); 44 topping instanced sesuai rasa (serutan + remah emas, sprinkles kapsul, pistachio, remah biskuit + garam laut). Idle: melayang sinus, rotasi Y pelan, miring mengikuti mouse, putaran spring 360 derajat setiap ganti rasa. Bisa diseret (inersia).
4. **HeroThrowSplatSection** (300vh, `sticky top-0 h-screen`), satu ScrollTrigger `scrub: 0.5` yang hanya menulis progres $p$. Empat layer: teks Hero (z-10), kanvas 3D 100vw x 100vh (z-20), `<ScreenGlazeSplatSVG />` (z-30), isi *Crafted to Melt* (z-40). Rumus fase ada di `src/lib/throwSplat.ts`:
   - Fase 1 ($0 \le p \le 0.38$): $t_1 = \mathrm{clamp}(p/0.38)$, $e = t_1^2$; donat dari $x = 1.65$ ke tengah, $z = 4.35\,e$, $r_x = 0.38 + (\tfrac{\pi}{2} - 0.38)\,t_1$, $r_z = 1.15\,e$; teks memudar $1 - \mathrm{clamp}(p/0.22)$.
   - Fase 2 ($0.36 \le p \le 0.52$): $t_2 = \mathrm{clamp}((p - 0.36)/0.14)$; squash $s_z \times (1 - 0.65\,t_2)$, $s_{xy} \times (1 + 0.45\,t_2)$; roti memudar pada $p$ 0.44 sampai 0.50; bercak glasir membesar dari tengah dan menutup kaca pada $p = 0.48$; topping terpental radial dan menempel di bidang kaca.
   - Fase 3 ($0.48 \le p \le 1$): $t_3 = \mathrm{clamp}((p - 0.48)/0.52)$; lapisan glasir tebal melorot dengan 8 tetesan memanjang, topping melorot $y \mathrel{-}= v_{slide}\,t_3$; isi *Crafted to Melt* muncul pada $p$ 0.56 sampai 0.82; tetesan hidup di tepi bawah setelah $p = 0.85$.
   - Fase 4: tidak ada state "sudah splat"; semua layer dihitung ulang dari $p$, jadi scroll ke atas me-rewind presisi.
5. **Topping selalu milik `masterDonutGroup`**: brioche, glasir, tetesan, dan 44 topping instanced ada di satu grup. Di Showcase, `PresentationControls` (drei) memutar grup itu, jadi topping ikut berputar. Di Hero, posisi topping di kaca dihitung sebagai matriks lokal $M_{lokal} = M_{grup}^{-1}\,M_{dunia}$.
6. **CTA & pill magnetik** (`useSpring` stiffness 220, damping 18, tarikan maksimal 8px), isian cair dari bawah, tekan `scale(0.96)`, panah bergeser saat hover.
7. **Kursor**: titik 6px (lerp 0.28) + cincin 28px (lerp 0.14) yang membesar transparan ke 38px di atas tombol/tautan. Pill label kecil `DRAG`/`VIEW` hanya di atas kanvas 3D dan foto kartu produk. Mati pada `pointer: coarse`.
8. **Pinned Flavor Showcase** 01/04 sampai 04/04 dengan donat 3D 360 sampai 440px (putar + skala memantul setiap ganti slide), **Grab a Donut**, **Build Your Box** (4/6/12), transisi **Box-Fold**, partikel parallax di zona tepi aman (blur 1 sampai 3px, `pointer-events: none`).

## Performa & aksesibilitas gerak
- **Tingkat render** (`src/lib/perf.ts`):
  - `high` (layar >= 768px): DPR maksimal 2, geometri penuh, bayangan 512px.
  - `lite` (layar < 768px, Save-Data, atau memori perangkat <= 2 GB): DPR maksimal 1.5, geometri dan bayangan lebih ringan.
  - `static` (tanpa WebGL): gambar render statis, chunk Three.js tidak diunduh.
- Kanvas berhenti merender (`frameloop="never"`) saat di luar viewport.
- Semua ScrollTrigger dibuat di dalam `gsap.context()` dan dibersihkan dengan `ctx.revert()` saat unmount. Audit 6 kali pindah halaman: Beranda 2 trigger (stage Hero + Showcase), halaman lain 0, stabil.
- Three.js, R3F, dan HDR ada di chunk lazy (`three-core`, `r3f`, `hdri`); `/menu`, `/box`, `/story` tidak mengunduhnya.
- Lingkungan pencahayaan memakai `city.exr` dari `@pmndrs/assets` yang dibundel lokal (`<Environment files=... />`), bukan `preset="city"` yang mengunduh HDR dari CDN saat runtime.
- `prefers-reduced-motion: reduce`: Lenis, parallax, kursor lerp, tilt, tarikan magnetik, idle dan putaran donat dimatikan; Hero tidak di-pin (tinggi normal), donat 3D tampil dalam pose diam, dan *Crafted to Melt* tampil sebagai seksi biasa. Loader memudar, bukan menggeser.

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
