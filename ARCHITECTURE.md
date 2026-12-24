# ARCHITECTURE.md — Website Toko Produk Digital

## 1. Stack Teknologi

| Layer | Teknologi | Alasan |
|---|---|---|
| Frontend | Next.js (App Router) + TypeScript | SSR, SEO produk bagus, satu repo dengan API |
| Styling | Tailwind CSS v4 + shadcn/ui | Token desain Neo-brutalism di `globals.css`, komponen aksesibel |
| Animasi | Motion (`motion/react`) | Efek tombol tertekan (*tactile press*) & transisi ringan |
| Backend | Next.js Route Handlers (`app/api/*`) | Cukup untuk katalog, checkout, webhook, dan admin tanpa server terpisah |
| Database | PostgreSQL (Supabase / Neon) | Relasional kuat untuk transaksi pesanan & hak akses |
| ORM | Prisma | Schema deklaratif, migrasi rapi, type-safe |
| Auth Admin | Signed HTTP-only Cookie (`jose`) | Ringan untuk login admin tanpa kompleksitas berlebih |
| Pembayaran | Transfer Manual + Siap Webhook (Midtrans/Xendit/Tripay) | MVP bisa langsung jalan dengan transfer/QRIS, siap upgrade otomatis |
| Gudang File | Google Drive / Cloud Storage Privat | File tetap di gudang aman; link hanya dibuka via portal token setelah lunas |

## 2. Struktur Folder

```text
toko-produk-digital/
├── app/
│   ├── (public)/                 # Etalase, detail produk, checkout, portal akses
│   │   ├── page.tsx              # Katalog utama + pencarian & filter
│   │   ├── produk/[slug]/page.tsx
│   │   ├── checkout/page.tsx
│   │   └── akses/[code]/page.tsx # Portal akses produk setelah lunas
│   ├── (admin)/                  # Dashboard pemilik toko
│   │   ├── admin/login/page.tsx
│   │   ├── admin/page.tsx        # Ringkasan omzet & pesanan
│   │   ├── admin/produk/page.tsx # CRUD produk & link Google Drive
│   │   └── admin/pesanan/page.tsx# Verifikasi pembayaran & kirim ulang akses
│   ├── api/
│   │   ├── products/route.ts
│   │   ├── orders/route.ts
│   │   ├── orders/[code]/route.ts
│   │   ├── webhooks/payment/route.ts
│   │   └── admin/                # Endpoint terproteksi auth admin
│   ├── globals.css
│   └── layout.tsx
├── components/
│   ├── ui/                       # Primitif shadcn + gaya Neo-brutalism
│   ├── store/                    # ProductCard, CartDrawer, CategoryChips
│   └── admin/                    # ProductForm, OrderTable
├── lib/
│   ├── db.ts                     # Prisma client
│   ├── auth.ts                   # Verifikasi session admin
│   ├── cart.ts                   # State keranjang (Zustand / localStorage)
│   └── validators.ts             # Schema Zod untuk form & API
├── prisma/
│   └── schema.prisma
├── PRD.md
├── DESIGN.md
├── ARCHITECTURE.md
├── TASKS.md
└── .env.example
```

## 3. Kontrak API Utama

| Method | Path | Auth | Input | Output |
|---|---|---|---|---|
| GET | `/api/products` | Publik | `?q, ?category` | `{ products[], categories[] }` (tanpa `secretFileUrl`) |
| GET | `/api/products/[slug]` | Publik | — | `{ product }` (tanpa `secretFileUrl`) |
| POST | `/api/orders` | Publik | `{ buyerName, buyerEmail, buyerWhatsapp, items[], paymentMethod }` | `{ orderCode, totalAmount, paymentInfo }` |
| POST | `/api/orders/[code]/proof` | Publik | `{ proofUrl }` | `{ status: "waiting_verification" }` |
| GET | `/api/orders/[code]` | Token/Email | `?email=...` | `{ order, accessItems[] }` (`secretFileUrl` hanya ada jika `paid`) |
| POST | `/api/webhooks/payment` | Signature | Payload gateway | `{ ok: true }` |
| POST | `/api/admin/login` | Publik | `{ email, password }` | Set HTTP-only cookie |
| GET/POST | `/api/admin/products` | Admin | Data produk + `secretFileUrl` | `{ products[] }` / `{ product }` |
| PATCH | `/api/admin/orders/[id]` | Admin | `{ action: "approve" \| "cancel" }` | `{ order }` + buat `AccessToken` |

## 4. Keputusan Teknis & Alasan
- **Guest Checkout (Tanpa Wajib Daftar):** Pembeli cukup isi Nama, Email, dan WhatsApp agar proses beli cepat dan tidak menurunkan konversi di HP.
- **Pemisahan `secretFileUrl`:** Field link Google Drive / file asli tidak pernah di-select pada query katalog publik. Hanya di-return oleh endpoint `/api/orders/[code]` jika `paymentStatus === 'paid'` dan email/token cocok.
- **Pembayaran Bertahap:** MVP mendukung **Transfer / QRIS Manual (upload bukti + tombol Setujui Admin)** dan menyediakan endpoint webhook siap pakai bila ingin disambungkan ke Midtrans/Xendit/Tripay.

## 5. Environment Variables (`.env.example`)

| Variabel | Keterangan | Contoh |
|---|---|---|
| `DATABASE_URL` | Koneksi PostgreSQL | `postgresql://user:pass@host:5432/tokodigital` |
| `ADMIN_EMAIL` | Email login admin | `admin@tokokamu.com` |
| `ADMIN_PASSWORD_HASH` | Hash password admin (bcrypt) | `$2a$10$...` |
| `AUTH_SECRET` | Secret penanda cookie session (min 32 char) | `ganti-dengan-random-32-karakter` |
| `PAYMENT_WEBHOOK_SECRET` | Secret verifikasi webhook gateway (opsional MVP) | `whsec_...` |
| `NEXT_PUBLIC_APP_URL` | URL utama website untuk link akses | `http://localhost:3000` |
