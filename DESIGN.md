# DESIGN.md — Toko Produk Digital (Gaya Neo-brutalism)

## 1. Arah Desain & Referensi
- **Gaya:** Neo-brutalism (ramah kreator, kontras tinggi, garis tegas, dan tombol aksi yang menonjol).
- **Inspirasi Utama:**
  - Gumroad (`https://gumroad.com`) — struktur etalase produk kreator & kartu harga tegas.
  - Neobrutalism UI (`https://www.neobrutalism.dev`) — komponen shadcn bergaya border tebal & offset shadow.
  - Dribbble Neo-brutalism (`https://dribbble.com/search/neubrutalism`) — palet pastel cerah & tata letak blok.
- **Target Perangkat:** Mobile-first (375px) hingga Desktop (1280px+).

## 2. Token Warna (`globals.css` / Tailwind v4)
Semua pasangan teks dan latar menjaga rasio kontras minimal **4.5:1**.

```css
:root {
  --bg: #fdfbf7;
  --surface: #ffffff;
  --surface-2: #f4efe6;
  --ink: #111111;
  --ink-muted: #4a4a4a;
  --border: #111111;
  --accent: #ff90e8;       /* Pink cerah khas kreator */
  --accent-ink: #111111;   /* Teks hitam tegas di atas aksen */
  --accent-2: #ffc900;     /* Kuning sorotan / badge promo */
  --tint: #fff0fb;
  --success: #16a34a;
  --warning: #d97706;
  --danger: #dc2626;

  --radius: 8px;
  --radius-btn: 8px;
  --border-width: 2px;
  --shadow: 4px 4px 0px #111111;
  --shadow-sm: 2px 2px 0px #111111;
  --heading-weight: 700;
  --heading-spacing: -0.02em;
}

.dark {
  --bg: #141414;
  --surface: #1e1e1e;
  --surface-2: #282828;
  --ink: #f8f8f8;
  --ink-muted: #b8b8b8;
  --border: #f8f8f8;
  --accent: #ff90e8;
  --accent-ink: #111111;
  --accent-2: #ffd43b;
  --tint: #2d1b29;
}
```

## 3. Tipografi
- **Font Judul (`--font-judul`):** `Space Grotesk` (Google Fonts, weight 600 & 700, letter-spacing `-0.02em`).
- **Font Isi (`--font-body`):** `DM Sans` (Google Fonts, weight 400, 500, 700).
- **Angka & Harga:** `tabular-nums` dan tebal (`font-bold`) agar daftar harga di kartu produk dan keranjang sejajar rapi.

## 4. Bentuk, Garis & Bayangan
- **Border:** `2px solid var(--border)` pada semua kartu produk, tombol utama, input form, modal/drawer, dan badge kategori.
- **Bayangan Keras (*Hard Offset Shadow*):** `4px 4px 0px var(--border)` untuk kartu dan tombol utama; `2px 2px 0px var(--border)` untuk badge & chip kategori.
- **Radius:** `8px` pada kartu & tombol (`--radius`), `999px` hanya untuk pill status kecil jika diperlukan.

## 5. Komponen Inti (shadcn/ui + Kustomisasi Neo-brutalism)
- **Navbar:** Logo brand di kiri, kolom pencarian ringkas di tengah, tombol **Keranjang (dengan badge jumlah)** + link **Cek Pesanan** di kanan.
- **Category Chips:** Bar horizontal *scrollable* di HP dengan gaya tombol border 2px (aktif: latar `--accent-2`).
- **Product Card:** Rasio gambar 16:10 atau 4:3 di atas, badge tipe file (`PDF`, `Canva`, `Video`) di pojok, judul maksimal 2 baris, harga tebal + harga coret (jika diskon), tombol **+ Keranjang** atau **Beli**.
- **Cart Drawer / Sheet:** Muncul dari kanan di desktop, atau dari bawah (*bottom sheet*) di HP; tampilkan ringkasan item, total harga, dan tombol **Lanjut Checkout**.
- **Order Access Card:** Kartu khusus setelah lunas berisi detail pesanan dan tombol besar **Unduh / Buka di Google Drive** per item.
- **Admin Table & Form:** Menggunakan `TanStack Table` + `Dialog/Sheet` dengan border 2px dan tombol aksi yang jelas.

## 6. Aturan Animasi (`Motion`)
- **Efek Tombol Tertekan (*Tactile Press*):** Saat hover, bayangan sedikit bergeser; saat ditekan (`whileTap`), tombol bergeser `translate(2px, 2px)` dan bayangan mengecil/hilang (durasi `100–150ms`).
- **Kemunculan Kartu Katalog:** Stagger ringan (`30–40ms` per kartu) hanya saat pertama kali dimuat.
- **Reduced Motion:** Wajib menghormati `prefers-reduced-motion: reduce` (menonaktifkan pergeseran/stagger otomatis).

## 7. Aturan 4 State Data (Wajib di Setiap Halaman)
1. **Loading:** Skeleton kartu/tabel dengan border 2px dan pulse halus.
2. **Empty:** Ilustrasi/ikon sederhana + pesan jelas + tombol aksi (misal: *"Produk tidak ditemukan — Reset Filter"*).
3. **Error:** Kotak peringatan kontras tinggi (`--danger`) + pesan manusiawi + tombol **Coba Lagi**.
4. **Success:** Toast notifikasi ber-border 2px (misal: *"Ditambahkan ke keranjang!"* atau *"Pembayaran terkonfirmasi!"*).
