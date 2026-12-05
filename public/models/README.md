Letakkan model donat sungguhan di `public/models/donut.glb` (format glTF binary).
Jika file ada, Hero memakai model ini; jika tidak, dipakai donat prosedural bawaan.
Pengecekan memakai magic bytes "glTF", jadi fallback SPA (index.html) tidak salah terbaca sebagai model.
