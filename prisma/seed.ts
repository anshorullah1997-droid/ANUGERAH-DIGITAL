import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // 1. Pengaturan Toko Default
  await prisma.siteSetting.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      brandName: "Anugerah Digital",
      heroSubtitle:
        "Kumpulan e-book, template Canva, Google Sheets, dan workshop siap pakai. Bayar sekali, akses Google Drive terbuka otomatis.",
      paymentBankInfo:
        "BCA 1234567890 a.n. Anugerah Digital | Mandiri 0987654321 a.n. Anugerah Digital",
      qrisImageUrl: "",
      whatsappAdmin: "6281234567890",
      contactEmail: "halo@anugerahdigital.id",
    },
  });

  // 2. Kategori Produk Digital
  const categories = [
    { name: "E-Book & Panduan", slug: "ebook-panduan", sortOrder: 1 },
    { name: "Template Canva", slug: "template-canva", sortOrder: 2 },
    { name: "Spreadsheet & Notion", slug: "spreadsheet-notion", sortOrder: 3 },
    { name: "Video & Kursus", slug: "video-kursus", sortOrder: 4 },
    { name: "Aset Desain & UI", slug: "aset-desain", sortOrder: 5 },
  ];

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, sortOrder: cat.sortOrder },
      create: cat,
    });
  }

  const ebookCat = await prisma.category.findUniqueOrThrow({ where: { slug: "ebook-panduan" } });
  const canvaCat = await prisma.category.findUniqueOrThrow({ where: { slug: "template-canva" } });
  const sheetCat = await prisma.category.findUniqueOrThrow({ where: { slug: "spreadsheet-notion" } });
  const videoCat = await prisma.category.findUniqueOrThrow({ where: { slug: "video-kursus" } });
  const desainCat = await prisma.category.findUniqueOrThrow({ where: { slug: "aset-desain" } });

  // 3. Katalog Produk Digital Lengkap
  const products = [
    {
      categoryId: ebookCat.id,
      title: "Playbook Jualan Produk Digital dari Nol",
      slug: "playbook-jualan-produk-digital",
      description:
        "Panduan langkah demi langkah riset ide, validasi pasar, membuat produk digital pertama, hingga strategi promosi di Instagram dan TikTok tanpa iklan mahal.",
      highlights:
        "85 halaman PDF interaktif|Checklist peluncuran 7 hari|Contoh copywriting halaman jualan|Update gratis selamanya",
      price: 149000,
      discountPrice: 79000,
      fileType: "PDF",
      coverUrl:
        "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=900&q=80",
      deliveryType: "gdrive",
      secretFileUrl:
        "https://drive.google.com/drive/folders/contoh-playbook-produk-digital",
      isActive: true,
    },
    {
      categoryId: canvaCat.id,
      title: "120+ Template Feed & Story Instagram UMKM",
      slug: "template-feed-story-umkm",
      description:
        "Kumpulan desain siap pakai di Canva Free maupun Pro. Tinggal ganti teks, warna brand, dan foto produk dalam 5 menit.",
      highlights:
        "120+ template carousel & single post|40 template IG Story promo|Link duplikasi Canva langsung|Panduan kombinasi font",
      price: 199000,
      discountPrice: 99000,
      fileType: "Canva",
      coverUrl:
        "https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&w=900&q=80",
      deliveryType: "gdrive",
      secretFileUrl:
        "https://drive.google.com/drive/folders/contoh-template-canva-umkm",
      isActive: true,
    },
    {
      categoryId: sheetCat.id,
      title: "Template Keuangan & Arus Kas Bisnis (Google Sheets)",
      slug: "template-keuangan-bisnis-sheets",
      description:
        "Catat pemasukan, pengeluaran, laba bersih otomatis, dan pantau grafik bulanan tanpa perlu jago rumus Excel.",
      highlights:
        "Dashboard grafik otomatis|Sheet pencatatan harian & HPP|Video tutorial pemakaian 10 menit|Bisa dipakai di HP & Laptop",
      price: 129000,
      discountPrice: 69000,
      fileType: "Sheets",
      coverUrl:
        "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=80",
      deliveryType: "gdrive",
      secretFileUrl:
        "https://drive.google.com/drive/folders/contoh-template-keuangan",
      isActive: true,
    },
    {
      categoryId: videoCat.id,
      title: "Mini Workshop: Bikin Landing Page Konversi Tinggi",
      slug: "mini-workshop-landing-page",
      description:
        "Rekaman workshop 4 modul membahas struktur penawaran, psikologi harga coret, dan cara menyusun testimoni yang meyakinkan pembeli.",
      highlights:
        "4 video HD total 90 menit|File slide presentasi PDF|Template struktur copywriting|Akses Google Drive permanen",
      price: 249000,
      discountPrice: 129000,
      fileType: "Video",
      coverUrl:
        "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80",
      deliveryType: "gdrive",
      secretFileUrl:
        "https://drive.google.com/drive/folders/contoh-mini-workshop-video",
      isActive: true,
    },
    {
      categoryId: sheetCat.id,
      title: "Notion Content Planner & Sistem Kreator",
      slug: "notion-content-planner-kreator",
      description:
        "Atur ide konten TikTok, Reels, YouTube, dan jadwal rilis produk digital dalam satu workspace Notion yang rapi.",
      highlights:
        "Kalender konten otomatis|Bank ide & hook viral|Tracker endorsement & penjualan|Template duplikasi 1 klik",
      price: 119000,
      discountPrice: null,
      fileType: "Notion",
      coverUrl:
        "https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?auto=format&fit=crop&w=900&q=80",
      deliveryType: "gdrive",
      secretFileUrl:
        "https://drive.google.com/drive/folders/contoh-notion-content-planner",
      isActive: true,
    },
    {
      categoryId: desainCat.id,
      title: "Paket Mockup Produk Digital & E-Book 3D",
      slug: "paket-mockup-produk-digital-3d",
      description:
        "Bikin tampilan cover e-book, tablet, dan layar laptop terlihat profesional untuk halaman jualanmu. Format PNG transparan & Canva.",
      highlights:
        "50+ mockup siap pakai|Resolusi tinggi 3000px|Bisa diedit di Canva & Figma|Lisensi komersial pribadi",
      price: 139000,
      discountPrice: 75000,
      fileType: "PNG/Canva",
      coverUrl:
        "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=80",
      deliveryType: "gdrive",
      secretFileUrl:
        "https://drive.google.com/drive/folders/contoh-mockup-produk-digital",
      isActive: true,
    },
  ];

  for (const prod of products) {
    await prisma.product.upsert({
      where: { slug: prod.slug },
      update: prod,
      create: prod,
    });
  }

  // 4. Produk Bundling Contoh: Paket Worksheet & Kartu Flash Interaktif
  const bundling = await prisma.product.upsert({
    where: { slug: "paket-worksheet-kartu-flash" },
    update: {
      categoryId: ebookCat.id,
      title: "Paket Worksheet & Kartu Flash Belajar Anak",
      description:
        "Paket lengkap lembar kerja cetak (worksheet) dan kartu flash interaktif yang bisa langsung dimainkan di HP/tablet tanpa terasa seperti membuka PDF biasa.",
      highlights:
        "30+ Lembar Worksheet tematik|Kartu Flash interaktif bisa dibalik di web|Terbagi rapi per kategori belajar|Bisa dicetak ulang kapan saja",
      price: 159000,
      discountPrice: 89000,
      fileType: "Interaktif + PDF",
      coverUrl:
        "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=900&q=80",
      deliveryType: "gdrive",
      secretFileUrl:
        "https://drive.google.com/drive/folders/contoh-paket-worksheet-flashcard",
      isActive: true,
    },
    create: {
      categoryId: ebookCat.id,
      title: "Paket Worksheet & Kartu Flash Belajar Anak",
      slug: "paket-worksheet-kartu-flash",
      description:
        "Paket lengkap lembar kerja cetak (worksheet) dan kartu flash interaktif yang bisa langsung dimainkan di HP/tablet tanpa terasa seperti membuka PDF biasa.",
      highlights:
        "30+ Lembar Worksheet tematik|Kartu Flash interaktif bisa dibalik di web|Terbagi rapi per kategori belajar|Bisa dicetak ulang kapan saja",
      price: 159000,
      discountPrice: 89000,
      fileType: "Interaktif + PDF",
      coverUrl:
        "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=900&q=80",
      deliveryType: "gdrive",
      secretFileUrl:
        "https://drive.google.com/drive/folders/contoh-paket-worksheet-flashcard",
      isActive: true,
    },
  });

  // Isi modul contoh per kategori untuk produk bundling (idempotent)
  const existingModules = await prisma.productModule.count({
    where: { productId: bundling.id },
  });
  if (existingModules === 0) {
    await prisma.productModule.createMany({
      data: [
        {
          productId: bundling.id,
          categoryLabel: "Kartu Flash",
          moduleType: "flashcard",
          title: "Kartu Flash: Kosakata Hewan & Alam",
          description: "Klik kartu untuk membalik dan melihat arti serta contoh kalimatnya.",
          contentData:
            "Kucing (Cat) | Hewan peliharaan berbulu lembut yang suka mengeong.\nMatahari (Sun) | Bintang di pusat tata surya yang menyinari bumi di pagi hari.\nPohon (Tree) | Tumbuhan berbatang kayu yang menghasilkan oksigen.\nPelangi (Rainbow) | Lengkungan tujuh warna di langit setelah hujan turun.",
          fileUrl: "https://drive.google.com/drive/folders/contoh-flashcard-hewan",
          sortOrder: 1,
        },
        {
          productId: bundling.id,
          categoryLabel: "Paket Worksheet",
          moduleType: "worksheet",
          title: "Worksheet Menulis & Mengenal Angka 1–20",
          description: "Lembar kerja latihan berhitung dan menebalkan angka siap cetak ukuran A4.",
          contentData:
            "Panduan Penggunaan:\n1. Gunakan kertas HVS A4 atau Art Paper 120gsm.\n2. Bisa dilaminasi agar bisa dipakai berulang dengan spidol wipe-clean.\n3. Kerjakan 1–2 lembar per hari agar anak tetap antusias.",
          fileUrl: "https://drive.google.com/drive/folders/contoh-worksheet-angka",
          sortOrder: 2,
        },
        {
          productId: bundling.id,
          categoryLabel: "Paket Worksheet",
          moduleType: "worksheet",
          title: "Worksheet Logika & Mencocokkan Bentuk",
          description: "Aktivitas gunting-tempel dan mencocokkan pola warna untuk melatih fokus.",
          contentData:
            "Tips Pendampingan:\nAjak anak menyebutkan nama bentuk dan warnanya sebelum menempelkan potongan gambar.",
          fileUrl: "https://drive.google.com/drive/folders/contoh-worksheet-logika",
          sortOrder: 3,
        },
        {
          productId: bundling.id,
          categoryLabel: "Panduan & Bonus",
          moduleType: "ebook",
          title: "Buku Panduan Orang Tua & Jadwal Belajar",
          description: "Panduan singkat menyusun rutinitas belajar 15 menit sehari tanpa gawai berlebih.",
          contentData:
            "Ringkasan 3 Prinsip:\n• Konsisten 15 menit lebih baik daripada 2 jam tapi jarang.\n• Beri pujian pada prosesnya, bukan hanya hasil benar.\n• Gunakan kartu flash sebelum tidur sebagai permainan tebak kata.",
          fileUrl: "https://drive.google.com/drive/folders/contoh-panduan-ortu",
          sortOrder: 4,
        },
      ],
    });
  }

  console.log("Seed selesai: Pengaturan toko, 5 kategori, 7 produk digital, dan modul interaktif siap pakai.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
