# PRD — Website Toko Produk Digital

## 1. Ringkasan Produk
Website toko produk digital mandiri yang dapat dibagikan melalui satu link utama, mampu menampilkan banyak produk lintas kategori, memproses pembelian (checkout + pembayaran), dan mengirimkan akses file digital (Google Drive atau Cloud Storage) secara aman setelah pesanan berstatus lunas.

## 2. Peran Pengguna (*User Roles*)
1. **Pengunjung / Pembeli:** Melihat katalog, mencari & memfilter produk, membaca detail & *preview* produk, melakukan checkout, dan mengakses/mengunduh produk yang sudah dibeli.
2. **Admin / Pemilik Toko:** Mengelola produk & kategori, mengatur link file sumber (Google Drive / URL privat), memantau pesanan masuk, memverifikasi pembayaran manual (jika dipakai), dan melihat ringkasan penjualan.

## 3. Alur Utama (*Main Flow*)
1. Pembeli membuka link website toko.
2. Pembeli mencari atau memilih kategori produk → membuka detail produk → klik **Beli Sekarang** atau tambah ke keranjang.
3. Pembeli mengisi data singkat (**Nama, Email aktif, No. WhatsApp**) → memilih metode pembayaran.
4. Pembeli membayar (otomatis via QRIS/VA Payment Gateway atau transfer manual + upload bukti).
5. Server memverifikasi status pembayaran menjadi **LUNAS**.
6. Pembeli diarahkan ke halaman **Akses Produk / Invoice** (serta menerima link akses via Email/WhatsApp) untuk mengunduh file atau membuka akses Google Drive.

## 4. Fitur MVP (Versi 1)
### Pembeli
- **Etalase & Katalog:** Hero banner, kolom pencarian, filter kategori, kartu produk (gambar *cover*, judul, harga normal/promo, badge tipe file seperti PDF/Canva/Video).
- **Detail Produk:** Galeri *preview*, deskripsi manfaat, daftar isi/apa yang didapat, FAQ singkat, tombol beli/tambah keranjang.
- **Keranjang & Checkout Ringkas:** Bisa beli langsung 1 produk atau beberapa produk sekaligus tanpa wajib daftar akun rumit di awal.
- **Portal Akses Produk:** Halaman khusus berisi daftar file yang sudah dibeli berdasarkan kode order + email.

### Admin
- **Manajemen Produk (CRUD):** Tambah/edit/nonaktifkan produk, atur harga, kategori, *cover*, dan link file asli (Google Drive / Cloud Storage).
- **Manajemen Pesanan:** Daftar pesanan beserta status (*Menunggu Bayar*, *Menunggu Verifikasi*, *Lunas*, *Dibatalkan*), aksi konfirmasi lunas, dan kirim ulang link akses.
- **Dashboard Ringkas:** Total omzet, jumlah pesanan lunas, dan produk terlaris.

## 5. Inventaris Data Utama
- **Categories:** `id`, `name`, `slug`, `sort_order`.
- **Products:** `id`, `category_id`, `title`, `slug`, `description`, `price`, `discount_price`, `file_type`, `cover_url`, `delivery_type` (`gdrive` | `storage` | `external`), `secret_file_url`, `is_active`, `created_at`.
- **Orders:** `id`, `order_code`, `buyer_name`, `buyer_email`, `buyer_whatsapp`, `total_amount`, `payment_method`, `payment_status` (`pending` | `waiting_verification` | `paid` | `cancelled`), `proof_url`, `paid_at`, `created_at`.
- **Order_Items:** `id`, `order_id`, `product_id`, `price_snapshot`.
- **Access_Tokens:** `id`, `order_id`, `token`, `expires_at`, `download_count`.

## 6. Keamanan & Perlindungan Aset Digital
- **Link Gudang Tersembunyi:** `secret_file_url` (link Google Drive / storage asli) tidak pernah dikirim ke browser sebelum `payment_status === 'paid'` di server.
- **Akses Bertoken / Terbatas:** Pengiriman file dilakukan melalui portal bertoken unik per pesanan (atau *Signed URL* jika memakai storage privat).
- **Validasi Pembayaran di Server:** Webhook Payment Gateway diverifikasi signature-nya di sisi server; aksi admin dilindungi autentikasi & role check.

## 7. Asumsi & Di Luar Scope MVP
- **Asumsi Stack:** Monorepo (Next.js App Router + PostgreSQL/Supabase + Tailwind CSS v4 + shadcn/ui).
- **Di Luar Scope MVP:** Sistem afiliasi/reseller, pemutar video kursus (*LMS*) penuh, langganan bulanan (*subscription*), dan multi-vendor.
