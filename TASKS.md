# TASKS.md — Rencana Kerja Bertahap

## Legenda
- `[ ]` belum | `[~]` sedang | `[x]` selesai
- Prioritas: **P0** (wajib untuk jalan), **P1** (penting), **P2** (peningkatan)

## Fase 1 — Fondasi Proyek & Desain
- [ ] **T-001 (P0)** Inisialisasi Next.js App Router + TypeScript + Tailwind CSS v4 + shadcn/ui
      Selesai kalau: `npm run dev` berjalan normal tanpa error di `localhost:3000`.
- [ ] **T-002 (P0)** Pasang token `DESIGN.md` (Neo-brutalism) ke `app/globals.css` & font `Space Grotesk` + `DM Sans` di `layout.tsx`
      Selesai kalau: warna latar `#fdfbf7`, border `2px`, shadow offset `4px 4px 0`, dan mode gelap berfungsi.
- [ ] **T-003 (P0)** Setup Prisma + skema database (`Category`, `Product`, `Order`, `OrderItem`, `AccessToken`) + seed contoh produk
      Selesai kalau: migrasi DB sukses dan data contoh muncul di Prisma Studio / query.

## Fase 2 — Etalase Toko & Katalog (Publik)
- [ ] **T-010 (P0)** API `GET /api/products` & `GET /api/products/[slug]` (pastikan `secretFileUrl` tidak ikut terkirim)
      Selesai kalau: response JSON mengembalikan daftar produk & detail tanpa field link rahasia.
- [ ] **T-011 (P0)** Halaman Utama `/` (Navbar, Hero singkat, Search, Category Chips, Grid `ProductCard` Neo-brutalism)
      Selesai kalau: responsif di 375px & 1280px, punya state loading/empty/error.
- [ ] **T-012 (P0)** Halaman Detail Produk `/produk/[slug]` (preview, deskripsi, harga/diskon, tombol Beli & + Keranjang)
      Selesai kalau: semua informasi produk tampil rapi dan tombol aksi berfungsi.
- [ ] **T-013 (P0)** Fitur Keranjang (`CartDrawer` / Bottom Sheet) dengan penyimpanan lokal
      Selesai kalau: tambah/hapus item, hitung total otomatis, dan badge jumlah di navbar terupdate.

## Fase 3 — Checkout & Portal Akses Produk
- [ ] **T-020 (P0)** API `POST /api/orders` & `POST /api/orders/[code]/proof` + validasi Zod
      Selesai kalau: pesanan baru tersimpan dengan `orderCode` unik dan total dihitung ulang di server.
- [ ] **T-021 (P0)** Halaman `/checkout` (form Nama, Email, WA + ringkasan keranjang + instruksi bayar & upload bukti)
      Selesai kalau: submit valid membuat pesanan dan mengarahkan ke halaman `/akses/[code]`.
- [ ] **T-022 (P0)** Halaman `/akses/[code]` + API `GET /api/orders/[code]` (verifikasi email/token)
      Selesai kalau: saat status belum lunas menampilkan status menunggu; saat `paid` menampilkan tombol unduh/Google Drive.

## Fase 4 — Dashboard Admin
- [ ] **T-030 (P0)** Auth Admin (`/admin/login` + middleware proteksi `/admin/*` & `/api/admin/*`)
      Selesai kalau: akses `/admin` tanpa cookie valid otomatis redirect ke `/admin/login`.
- [ ] **T-031 (P0)** Halaman `/admin/produk` (daftar produk + form tambah/edit produk termasuk `secretFileUrl`)
      Selesai kalau: admin bisa menambah, mengubah, dan menonaktifkan produk dari UI.
- [ ] **T-032 (P0)** Halaman `/admin/pesanan` (daftar order, lihat bukti transfer, tombol Setujui / Batalkan)
      Selesai kalau: klik **Setujui** mengubah status jadi `paid`, membuat token akses, dan langsung membuka akses di `/akses/[code]`.
- [ ] **T-033 (P1)** Ringkasan Dashboard `/admin` (total omzet, jumlah order lunas, produk terlaris)
      Selesai kalau: angka ringkasan sesuai dengan data di database.

## Fase 5 — Animasi, Keamanan, Tes & Deploy
- [ ] **T-040 (P1)** Pasang micro-interaction Neo-brutalism (*tactile press* pada tombol, stagger katalog, `prefers-reduced-motion`)
      Selesai kalau: klik tombol terasa responsif dan tidak memperlambat navigasi.
- [ ] **T-041 (P0)** Audit Keamanan (cek tidak ada kebocoran `secretFileUrl`, proteksi admin API, validasi harga di server)
      Selesai kalau: seluruh checklist keamanan P0 lolos.
- [ ] **T-042 (P0)** Uji end-to-end (alur beli → verifikasi admin → akses link Google Drive) + `npm run build`
      Selesai kalau: build produksi sukses tanpa error dan alur utama teruji.
