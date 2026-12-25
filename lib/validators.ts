import { z } from "zod";

export const createOrderSchema = z.object({
  buyerName: z.string().trim().min(2, "Nama minimal 2 karakter").max(100),
  buyerEmail: z.string().trim().email("Format email tidak valid").max(150),
  buyerWhatsapp: z
    .string()
    .trim()
    .min(9, "Nomor WhatsApp minimal 9 digit")
    .max(20),
  paymentMethod: z.enum(["transfer", "qris"]).default("transfer"),
  productIds: z
    .array(z.string().min(1))
    .min(1, "Pilih minimal 1 produk untuk checkout")
    .max(20),
});

export const uploadProofSchema = z.object({
  proofUrl: z
    .string()
    .trim()
    .min(5, "Masukkan link bukti transfer atau catatan pembayaran")
    .max(500),
});

export const adminLoginSchema = z.object({
  email: z.string().trim().email("Email tidak valid"),
  password: z.string().min(1, "Password wajib diisi"),
});

export const adminProductSchema = z.object({
  categoryId: z.string().min(1, "Kategori wajib dipilih"),
  title: z.string().trim().min(3, "Judul minimal 3 karakter").max(150),
  slug: z
    .string()
    .trim()
    .min(3)
    .max(150)
    .regex(/^[a-z0-9-]+$/, "Slug hanya boleh huruf kecil, angka, dan tanda hubung"),
  description: z.string().trim().min(10, "Deskripsi minimal 10 karakter"),
  highlights: z.string().trim().optional().default(""),
  price: z.coerce.number().int().min(0, "Harga tidak boleh negatif"),
  discountPrice: z.coerce
    .number()
    .int()
    .min(0)
    .nullable()
    .optional(),
  fileType: z.string().trim().min(1, "Tipe file wajib diisi").max(30),
  coverUrl: z.string().trim().min(5, "Gambar cover wajib diisi"),
  deliveryType: z.enum(["gdrive", "storage", "external"]).default("gdrive"),
  secretFileUrl: z.string().trim().url("URL file Google Drive / produk tidak valid"),
  isActive: z.boolean().default(true),
});

export const adminOrderActionSchema = z.object({
  action: z.enum(["approve", "cancel"]),
});

export const contactMessageSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(100),
  email: z.string().trim().email("Email tidak valid").max(150),
  topic: z.string().trim().max(80).optional().default("umum"),
  message: z.string().trim().min(5, "Pesan minimal 5 karakter").max(1500),
});

export const siteSettingSchema = z.object({
  brandName: z.string().trim().min(2, "Nama brand minimal 2 karakter").max(80),
  heroTitle: z.string().trim().min(5, "Judul utama minimal 5 karakter").max(200),
  heroSubtitle: z.string().trim().min(5, "Subjudul minimal 5 karakter").max(400),
  heroImagesJson: z.string().trim().max(2000000).optional().default(""),
  folderCardsJson: z.string().trim().max(2000000).optional().default(""),
  aboutTag: z.string().trim().min(2).max(80).optional().default("Tentang Kami"),
  aboutText: z.string().trim().min(10, "Teks tentang kami minimal 10 karakter").max(1000),
  aboutImageUrl: z.string().trim().min(5, "Gambar tentang kami wajib diisi").max(500000),
  systemTitle: z.string().trim().min(3).max(150).optional().default("Sekali bayar, akses aman"),
  systemSubtitle: z.string().trim().min(5).max(400).optional().default(""),
  footerText: z.string().trim().min(3).max(200).optional().default("Aset digital rapi, siap pakai setiap hari."),
  paymentBankInfo: z.string().trim().min(5, "Info rekening wajib diisi").max(400),
  qrisImageUrl: z.string().trim().max(500000).optional().default(""),
  whatsappAdmin: z.string().trim().min(8, "Nomor WhatsApp admin wajib diisi").max(25),
  contactEmail: z.string().trim().email("Email kontak tidak valid").max(150),
});

export const adminCategorySchema = z.object({
  name: z.string().trim().min(2, "Nama kategori minimal 2 karakter").max(80),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Slug hanya boleh huruf kecil, angka, dan tanda hubung"),
  sortOrder: z.coerce.number().int().min(0).default(0),
});
