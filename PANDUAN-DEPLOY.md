# Panduan Publish & Deploy Anugerah Digital (Supabase + GitHub + Vercel)

Panduan ini disusun langkah demi langkah untuk pemula. Ikuti berurutan dari **Langkah 1** sampai **Langkah 5**.

---

## Langkah 1 — Siapkan Database di Supabase (Gratis)

1. Buka [supabase.com](https://supabase.com) lalu daftar/login (bisa pakai akun GitHub).
2. Klik **New Project**:
   * **Name:** `anugerah-digital`
   * **Database Password:** buat password yang kuat dan **catat baik-baik** (jangan pakai karakter aneh seperti `@` atau `#` agar URL tidak error).
   * **Region:** pilih **Southeast Asia (Singapore)** agar cepat diakses dari Indonesia.
   * Klik **Create new project** dan tunggu ~1–2 menit sampai selesai.
3. Setelah proyek siap, klik tombol **Connect** di bagian atas dashboard Supabase (atau masuk ke **Project Settings → Database**):
   * Salin **Transaction pooler** (port `6543`) → ini untuk `DATABASE_URL` (tambahkan `?pgbouncer=true` di ujungnya).
   * Salin **Session pooler** atau **Direct connection** (port `5432`) → ini untuk `DIRECT_URL`.

---

## Langkah 2 — Buat Tabel & Isi Produk Awal ke Supabase

Di komputer kamu, buka file `.env` di folder `toko-produk-digital`, lalu isi `DATABASE_URL` dan `DIRECT_URL` dengan link dari Supabase di Langkah 1.

Setelah itu, buka terminal di folder `c:\Users\lenovo\.santrihub\toko-produk-digital` dan jalankan 2 perintah ini:

```powershell
npx.cmd prisma db push
npm.cmd run db:seed
```

Jika sukses, cek di dashboard Supabase menu **Table Editor** — kamu akan melihat tabel `Product`, `Category`, `Order`, `ProductModule`, dan `SiteSetting` sudah terisi 7 produk digital contoh!

---

## Langkah 3 — Upload Kode ke GitHub

1. Buka [github.com](https://github.com), login, lalu klik **New** (ikon `+` di pojok kanan atas → **New repository**).
2. Isi **Repository name:** `anugerah-digital` (boleh **Private** atau **Public**), lalu klik **Create repository**.
3. Di terminal folder `c:\Users\lenovo\.santrihub\toko-produk-digital`, jalankan perintah berikut (ganti `USERNAME` dengan username GitHub-mu):

```powershell
git init
git add .
git commit -m "Initial commit: Anugerah Digital"
git branch -M main
git remote add origin https://github.com/USERNAME/anugerah-digital.git
git push -u origin main
```

> **Tenang:** File `.env` sudah otomatis diabaikan oleh `.gitignore`, jadi password database & adminmu **tidak akan ikut ter-upload** ke GitHub.

---

## Langkah 4 — Publish Website ke Vercel (Gratis)

1. Buka [vercel.com](https://vercel.com) dan login menggunakan akun **GitHub**.
2. Klik **Add New... → Project**.
3. Pilih repository **`anugerah-digital`** yang baru kamu upload, lalu klik **Import**.
4. Sebelum klik **Deploy**, buka bagian **Environment Variables** dan masukkan satu per satu:
   * `DATABASE_URL` = *(link Transaction pooler Supabase port 6543 + `?pgbouncer=true`)*
   * `DIRECT_URL` = *(link Session/Direct connection Supabase port 5432)*
   * `ADMIN_EMAIL` = *(email admin pilihanmu, misal `admin@anugerahdigital.id`)*
   * `ADMIN_PASSWORD` = *(password admin yang kuat)*
   * `AUTH_SECRET` = *(teks acak minimal 32 karakter, misal `anugerah-digital-rahasia-2026-aman-sekali`)*
   * `NEXT_PUBLIC_APP_URL` = `https://anugerah-digital.vercel.app` *(bisa disesuaikan nanti setelah dapat URL)*
5. Klik **Deploy** dan tunggu ~1–2 menit sampai muncul perayaan **Congratulations!**

---

## Langkah 5 — Cek Website Live & Mulai Jualan

1. Klik tombol **Visit** di Vercel untuk membuka website **Anugerah Digital** versi publikmu.
2. Buka `https://domain-kamu.vercel.app/admin` → login dengan `ADMIN_EMAIL` dan `ADMIN_PASSWORD` yang kamu masukkan di Vercel.
3. Masuk ke tab **Pengaturan Toko** untuk mengisi nomor rekening & kontak WhatsApp aslimu, lalu masuk ke tab **Produk** untuk mengganti link Google Drive contoh dengan link produk digital aslimu!
