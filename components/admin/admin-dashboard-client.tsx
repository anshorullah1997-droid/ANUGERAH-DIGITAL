"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ExternalLink,
  FolderKanban,
  Loader2,
  LogOut,
  Mail,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Settings,
  ShoppingCart,
  Store,
  Trash2,
  Upload,
  XCircle,
} from "lucide-react";
import { useCart } from "@/components/providers";
import { formatRupiah, formatTanggal } from "@/lib/format";
import { compressImageToDataUrl } from "@/lib/image-upload";

export interface AdminOrder {
  id: string;
  orderCode: string;
  buyerName: string;
  buyerEmail: string;
  buyerWhatsapp: string;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  proofUrl: string | null;
  createdAt: string;
  accessTokens?: Array<{ token: string }>;
  items: Array<{ id: string; titleSnapshot: string; priceSnapshot: number }>;
}

export interface AdminProduct {
  id: string;
  categoryId: string;
  title: string;
  slug: string;
  description: string;
  highlights: string;
  price: number;
  discountPrice: number | null;
  fileType: string;
  coverUrl: string;
  deliveryType: string;
  secretFileUrl: string;
  isActive: boolean;
  category: { id: string; name: string; slug?: string };
}

export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  sortOrder: number;
  _count?: { products: number };
}

export interface ContactMsg {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface SiteSetting {
  brandName: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImagesJson: string;
  folderCardsJson: string;
  aboutTag: string;
  aboutText: string;
  aboutImageUrl: string;
  systemTitle: string;
  systemSubtitle: string;
  footerText: string;
  paymentBankInfo: string;
  qrisImageUrl: string;
  whatsappAdmin: string;
  contactEmail: string;
}

export interface AdminInitialData {
  orders: AdminOrder[];
  products: AdminProduct[];
  categories: CategoryItem[];
  messages: ContactMsg[];
  setting: SiteSetting;
}

interface HeroCardSetting {
  label: string;
  sub: string;
  imageUrl: string;
}

interface FolderCardSetting {
  title: string;
  lead: string;
  imageUrl: string;
  color?: string;
  items?: Array<[string, string, string]>;
}

const RACK_COLOR_SWATCHES: Array<{ name: string; hex: string }> = [
  { name: "Biru Langit", hex: "#86cdf5" },
  { name: "Oranye Tomat", hex: "#ff6b3d" },
  { name: "Hijau Daun", hex: "#82d46c" },
  { name: "Kuning", hex: "#ffcb3d" },
  { name: "Ungu", hex: "#c4a8ff" },
  { name: "Pink", hex: "#ff9fc6" },
  { name: "Mint", hex: "#6ee7b7" },
  { name: "Peach", hex: "#fdba74" },
];

const DEFAULT_RACK_ITEMS: Array<[string, string, string]> = [
  ["Format", "Digital Siap Pakai", "Instan"],
  ["Akses", "HP & Laptop", "Permanen"],
];

interface ProductModuleItem {
  id: string;
  categoryLabel: string;
  moduleType: string;
  title: string;
  description: string;
}

const DEFAULT_HERO_CARDS: HeroCardSetting[] = [
  {
    label: "E-Book PDF",
    sub: "",
    imageUrl:
      "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=480&q=75",
  },
  {
    label: "Template Canva",
    sub: "Siap edit 5 menit",
    imageUrl:
      "https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?auto=format&fit=crop&w=480&q=75",
  },
  {
    label: "Google Sheets",
    sub: "",
    imageUrl:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=520&q=75",
  },
  {
    label: "Video Workshop",
    sub: "Akses Drive permanen",
    imageUrl:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=480&q=75",
  },
  {
    label: "Aset Bisnis",
    sub: "",
    imageUrl:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=480&q=75",
  },
];

const DEFAULT_FOLDER_CARDS: FolderCardSetting[] = [
  {
    color: "#86cdf5",
    title: "E-Book & Panduan",
    lead: "Panduan taktis yang bisa langsung dipraktikkan hari ini, bukan teori panjang.",
    imageUrl:
      "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=75",
    items: [
      ["Format", "PDF Interaktif", "Siap baca"],
      ["Perangkat", "HP & Laptop", "Responsif"],
    ],
  },
  {
    color: "#ff6b3d",
    title: "Template Canva",
    lead: "Tinggal duplikasi link, ganti teks & warna brand, langsung siap posting.",
    imageUrl:
      "https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?auto=format&fit=crop&w=800&q=75",
    items: [
      ["Akun", "Canva Free / Pro", "100% edit"],
      ["Pengiriman", "Link Duplikasi", "Instan"],
    ],
  },
  {
    color: "#82d46c",
    title: "Spreadsheet & Notion",
    lead: "Sistem pencatatan keuangan, stok, dan konten dengan rumus otomatis.",
    imageUrl:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=75",
    items: [
      ["Platform", "Google Sheets", "Otomatis"],
      ["Tutorial", "Video Singkat", "Termasuk"],
    ],
  },
];

const EMPTY_PRODUCT_FORM = {
  categoryId: "",
  title: "",
  slug: "",
  description: "",
  highlights: "",
  price: "99000",
  discountPrice: "",
  fileType: "PDF",
  coverUrl:
    "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=900&q=80",
  deliveryType: "gdrive",
  secretFileUrl: "",
};

function parseHeroCards(jsonStr: string): HeroCardSetting[] {
  if (!jsonStr) return DEFAULT_HERO_CARDS;
  try {
    const parsed = JSON.parse(jsonStr);
    if (Array.isArray(parsed) && parsed.length === 5) return parsed;
  } catch {
    // gunakan default
  }
  return DEFAULT_HERO_CARDS;
}

function parseFolderCards(jsonStr: string): FolderCardSetting[] {
  if (!jsonStr) return DEFAULT_FOLDER_CARDS;
  try {
    const parsed = JSON.parse(jsonStr);
    if (Array.isArray(parsed) && parsed.length >= 1) {
      return parsed.map((item, idx) => {
        const d = DEFAULT_FOLDER_CARDS[idx] || {
          color: RACK_COLOR_SWATCHES[idx % RACK_COLOR_SWATCHES.length].hex,
          title: `Rak ${idx + 1}`,
          lead: "Koleksi produk digital siap pakai.",
          imageUrl: DEFAULT_FOLDER_CARDS[0].imageUrl,
          items: DEFAULT_RACK_ITEMS,
        };
        return {
          color:
            typeof item?.color === "string" && item.color.trim()
              ? item.color.trim()
              : d.color,
          title: item?.title || d.title,
          lead: item?.lead || d.lead,
          imageUrl: item?.imageUrl || d.imageUrl,
          items:
            Array.isArray(item?.items) && item.items.length > 0
              ? item.items
              : d.items,
        };
      });
    }
  } catch {
    // gunakan default
  }
  return DEFAULT_FOLDER_CARDS;
}

export function AdminDashboardClient({
  adminEmail,
  initialData,
}: {
  adminEmail: string;
  initialData: AdminInitialData;
}) {
  const router = useRouter();
  const { showToast } = useCart();

  const [tab, setTab] = useState<
    "orders" | "products" | "categories" | "messages" | "settings"
  >("orders");
  const [orders, setOrders] = useState<AdminOrder[]>(initialData.orders);
  const [products, setProducts] = useState<AdminProduct[]>(initialData.products);
  const [categories, setCategories] = useState<CategoryItem[]>(
    initialData.categories
  );
  const [messages, setMessages] = useState<ContactMsg[]>(initialData.messages);
  const [settings, setSettings] = useState<SiteSetting>(initialData.setting);
  const [heroCards, setHeroCards] = useState<HeroCardSetting[]>(() =>
    parseHeroCards(initialData.setting.heroImagesJson)
  );
  const [folderCards, setFolderCards] = useState<FolderCardSetting[]>(() =>
    parseFolderCards(initialData.setting.folderCardsJson)
  );

  const [settingSubTab, setSettingSubTab] = useState<
    "hero" | "folders" | "about" | "payment"
  >("hero");
  const [refreshing, setRefreshing] = useState(false);

  // Per-action busy states so every single click gives instant visual feedback
  const [busyOrderId, setBusyOrderId] = useState<string | null>(null);
  const [savingProduct, setSavingProduct] = useState(false);
  const [busyProductId, setBusyProductId] = useState<string | null>(null);
  const [savingCategory, setSavingCategory] = useState(false);
  const [busyCategoryId, setBusyCategoryId] = useState<string | null>(null);
  const [busyMessageId, setBusyMessageId] = useState<string | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);
  const [uploadingCount, setUploadingCount] = useState(0);
  const [loggingOut, setLoggingOut] = useState(false);

  // Product Add/Edit State
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [form, setForm] = useState(() => ({
    ...EMPTY_PRODUCT_FORM,
    categoryId: initialData.categories[0]?.id || "",
  }));

  // Category Form State
  const [catName, setCatName] = useState("");
  const [catSlug, setCatSlug] = useState("");

  // Module Manager State
  const [managingProduct, setManagingProduct] = useState<AdminProduct | null>(
    null
  );
  const [productModules, setProductModules] = useState<ProductModuleItem[]>([]);
  const [loadingModules, setLoadingModules] = useState(false);
  const [savingModule, setSavingModule] = useState(false);
  const [busyModuleId, setBusyModuleId] = useState<string | null>(null);
  const [modForm, setModForm] = useState({
    categoryLabel: "Paket Worksheet",
    moduleType: "worksheet",
    title: "",
    description: "",
    contentData: "",
    fileUrl: "",
  });

  const stats = useMemo(() => {
    const paidOrders = orders.filter((o) => o.paymentStatus === "paid");
    return {
      totalOrders: orders.length,
      paidCount: paidOrders.length,
      waitingCount: orders.filter(
        (o) => o.paymentStatus === "waiting_verification"
      ).length,
      totalRevenue: paidOrders.reduce((sum, o) => sum + o.totalAmount, 0),
    };
  }, [orders]);

  const unreadMessages = useMemo(
    () => messages.filter((m) => !m.isRead).length,
    [messages]
  );

  // Silent manual refresh — never blanks the screen with a skeleton
  const refreshAll = async () => {
    if (refreshing) return;
    setRefreshing(true);
    try {
      const [ordRes, prodRes, catRes, msgRes, setRes] = await Promise.all([
        fetch("/api/admin/orders"),
        fetch("/api/admin/products"),
        fetch("/api/admin/categories"),
        fetch("/api/admin/messages"),
        fetch("/api/admin/settings"),
      ]);
      if (ordRes.status === 401 || prodRes.status === 401) {
        router.push("/admin/login");
        return;
      }
      const [ordJson, prodJson, catJson, msgJson, setJson] = await Promise.all([
        ordRes.json(),
        prodRes.json(),
        catRes.json(),
        msgRes.json(),
        setRes.json(),
      ]);
      setOrders(ordJson.orders || []);
      setProducts(prodJson.products || []);
      setCategories(catJson.categories || []);
      setMessages(msgJson.messages || []);
      if (setJson.setting) {
        setSettings(setJson.setting);
        setHeroCards(parseHeroCards(setJson.setting.heroImagesJson));
        setFolderCards(parseFolderCards(setJson.setting.folderCardsJson));
      }
      showToast("Data berhasil disegarkan");
    } catch {
      showToast("Gagal menyegarkan data", "error");
    } finally {
      setRefreshing(false);
    }
  };

  const handleOrderAction = async (
    orderId: string,
    action: "approve" | "cancel"
  ) => {
    if (busyOrderId) return;
    setBusyOrderId(orderId);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "Gagal memproses pesanan", "error");
        return;
      }
      if (json.order) {
        setOrders((prev) =>
          prev.map((o) =>
            o.id === orderId
              ? {
                  ...o,
                  paymentStatus: json.order.paymentStatus,
                  accessTokens: json.order.accessTokens ?? o.accessTokens,
                }
              : o
          )
        );
      }
      showToast(
        action === "approve"
          ? "Pesanan disetujui! Akses Google Drive pembeli sudah terbuka."
          : "Pesanan dibatalkan."
      );
    } catch {
      showToast("Koneksi gagal saat memproses pesanan", "error");
    } finally {
      setBusyOrderId(null);
    }
  };

  const openAddProduct = () => {
    setEditingProductId(null);
    setForm({
      ...EMPTY_PRODUCT_FORM,
      categoryId: categories[0]?.id || "",
    });
    setShowProductForm(true);
  };

  const openEditProduct = (p: AdminProduct) => {
    setEditingProductId(p.id);
    setForm({
      categoryId: p.categoryId,
      title: p.title,
      slug: p.slug,
      description: p.description,
      highlights: p.highlights || "",
      price: String(p.price),
      discountPrice: p.discountPrice !== null ? String(p.discountPrice) : "",
      fileType: p.fileType,
      coverUrl: p.coverUrl,
      deliveryType: p.deliveryType || "gdrive",
      secretFileUrl: p.secretFileUrl,
    });
    setShowProductForm(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingProduct || uploadingCount > 0) return;

    if (!form.categoryId) {
      showToast("Pilih kategori produk terlebih dahulu", "error");
      return;
    }
    if (form.title.trim().length < 3) {
      showToast("Judul produk minimal 3 karakter", "error");
      return;
    }
    if (!/^[a-z0-9-]{3,}$/.test(form.slug.trim())) {
      showToast("Slug hanya boleh huruf kecil, angka, dan tanda hubung", "error");
      return;
    }
    if (form.description.trim().length < 10) {
      showToast("Deskripsi produk minimal 10 karakter", "error");
      return;
    }
    if (!form.secretFileUrl.trim().startsWith("http")) {
      showToast("Link rahasia produk harus berupa URL valid (https://...)", "error");
      return;
    }

    setSavingProduct(true);
    try {
      const payload = {
        ...form,
        title: form.title.trim(),
        slug: form.slug.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        discountPrice: form.discountPrice ? Number(form.discountPrice) : null,
        isActive: editingProductId
          ? products.find((p) => p.id === editingProductId)?.isActive ?? true
          : true,
      };

      const url = editingProductId
        ? `/api/admin/products/${editingProductId}`
        : "/api/admin/products";
      const method = editingProductId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "Gagal menyimpan produk", "error");
        return;
      }

      if (json.product) {
        if (editingProductId) {
          setProducts((prev) =>
            prev.map((p) => (p.id === editingProductId ? json.product : p))
          );
        } else {
          setProducts((prev) => [json.product, ...prev]);
          setCategories((prev) =>
            prev.map((c) =>
              c.id === json.product.categoryId
                ? {
                    ...c,
                    _count: { products: (c._count?.products ?? 0) + 1 },
                  }
                : c
            )
          );
        }
      }

      showToast(
        editingProductId
          ? "Produk berhasil diperbarui!"
          : "Produk baru berhasil ditambahkan!"
      );
      setShowProductForm(false);
      setEditingProductId(null);
    } catch {
      showToast("Koneksi gagal saat menyimpan produk", "error");
    } finally {
      setSavingProduct(false);
    }
  };

  const handleToggleProduct = async (productId: string, isActive: boolean) => {
    if (busyProductId) return;
    setBusyProductId(productId);
    try {
      const res = await fetch(`/api/admin/products/${productId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !isActive }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "Gagal mengubah status produk", "error");
        return;
      }
      setProducts((prev) =>
        prev.map((p) =>
          p.id === productId ? { ...p, isActive: !isActive } : p
        )
      );
      showToast(!isActive ? "Produk ditampilkan di toko" : "Produk disembunyikan");
    } catch {
      showToast("Koneksi gagal saat mengubah status", "error");
    } finally {
      setBusyProductId(null);
    }
  };

  const handleDeleteProduct = async (productId: string, title: string) => {
    if (busyProductId) return;
    if (!confirm(`Hapus produk "${title}"?`)) return;
    setBusyProductId(productId);
    try {
      const target = products.find((p) => p.id === productId);
      const res = await fetch(`/api/admin/products/${productId}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "Gagal menghapus produk", "error");
        return;
      }
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      if (target) {
        setCategories((prev) =>
          prev.map((c) =>
            c.id === target.categoryId
              ? {
                  ...c,
                  _count: {
                    products: Math.max(0, (c._count?.products ?? 1) - 1),
                  },
                }
              : c
          )
        );
      }
      if (managingProduct?.id === productId) setManagingProduct(null);
      showToast("Produk dihapus");
    } catch {
      showToast("Koneksi gagal saat menghapus produk", "error");
    } finally {
      setBusyProductId(null);
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingCategory) return;
    if (catName.trim().length < 2) {
      showToast("Nama kategori minimal 2 karakter", "error");
      return;
    }
    if (!/^[a-z0-9-]{2,}$/.test(catSlug.trim())) {
      showToast("Slug hanya boleh huruf kecil, angka, dan tanda hubung", "error");
      return;
    }
    setSavingCategory(true);
    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: catName.trim(),
          slug: catSlug.trim(),
          sortOrder: categories.length + 1,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "Gagal menambah kategori", "error");
        return;
      }
      if (json.category) {
        setCategories((prev) => [...prev, json.category]);
      }
      showToast("Kategori ditambahkan!");
      setCatName("");
      setCatSlug("");
    } catch {
      showToast("Koneksi gagal saat menambah kategori", "error");
    } finally {
      setSavingCategory(false);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (busyCategoryId) return;
    setBusyCategoryId(id);
    try {
      const res = await fetch(`/api/admin/categories?id=${id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "Gagal menghapus kategori", "error");
        return;
      }
      setCategories((prev) => prev.filter((c) => c.id !== id));
      showToast("Kategori dihapus");
    } catch {
      showToast("Koneksi gagal saat menghapus kategori", "error");
    } finally {
      setBusyCategoryId(null);
    }
  };

  const handleMarkMessageRead = async (id: string) => {
    if (busyMessageId) return;
    setBusyMessageId(id);
    try {
      const res = await fetch("/api/admin/messages", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (!res.ok) {
        showToast("Gagal memperbarui pesan", "error");
        return;
      }
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, isRead: true } : m))
      );
      showToast("Pesan ditandai sudah dibaca");
    } catch {
      showToast("Koneksi gagal", "error");
    } finally {
      setBusyMessageId(null);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingSettings) return;
    if (uploadingCount > 0) {
      showToast("Tunggu sebentar, gambar masih diproses...", "error");
      return;
    }

    // Validasi manual agar tidak terblokir diam-diam di sub-tab yang tersembunyi
    if (settings.brandName.trim().length < 2) {
      setSettingSubTab("hero");
      showToast("Nama Brand minimal 2 karakter (Tab 1: Identitas & Hero)", "error");
      return;
    }
    if (settings.heroTitle.trim().length < 5) {
      setSettingSubTab("hero");
      showToast("Judul Besar Hero minimal 5 karakter (Tab 1: Identitas & Hero)", "error");
      return;
    }
    if (settings.heroSubtitle.trim().length < 5) {
      setSettingSubTab("hero");
      showToast("Subjudul Hero minimal 5 karakter (Tab 1: Identitas & Hero)", "error");
      return;
    }
    if (settings.aboutText.trim().length < 10) {
      setSettingSubTab("about");
      showToast("Paragraf Tentang Kami minimal 10 karakter (Tab 3: Tentang & Sistem)", "error");
      return;
    }
    if (settings.aboutImageUrl.trim().length < 5) {
      setSettingSubTab("about");
      showToast("Foto Tentang Kami wajib diisi (Tab 3: Tentang & Sistem)", "error");
      return;
    }
    if (settings.paymentBankInfo.trim().length < 5) {
      setSettingSubTab("payment");
      showToast("Informasi Rekening wajib diisi (Tab 4: Pembayaran & Kontak)", "error");
      return;
    }
    if (settings.whatsappAdmin.trim().length < 8) {
      setSettingSubTab("payment");
      showToast("Nomor WhatsApp Admin minimal 8 digit (Tab 4: Pembayaran & Kontak)", "error");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(settings.contactEmail.trim())) {
      setSettingSubTab("payment");
      showToast("Format Email Kontak tidak valid (Tab 4: Pembayaran & Kontak)", "error");
      return;
    }

    setSavingSettings(true);
    try {
      const payload: SiteSetting = {
        ...settings,
        brandName: settings.brandName.trim(),
        heroTitle: settings.heroTitle.trim(),
        heroSubtitle: settings.heroSubtitle.trim(),
        aboutText: settings.aboutText.trim(),
        paymentBankInfo: settings.paymentBankInfo.trim(),
        whatsappAdmin: settings.whatsappAdmin.trim(),
        contactEmail: settings.contactEmail.trim(),
        heroImagesJson: JSON.stringify(heroCards),
        folderCardsJson: JSON.stringify(folderCards),
      };

      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "Gagal menyimpan pengaturan", "error");
        return;
      }
      if (json.setting) {
        setSettings(json.setting);
        setHeroCards(parseHeroCards(json.setting.heroImagesJson));
        setFolderCards(parseFolderCards(json.setting.folderCardsJson));
      }
      showToast("Semua pengaturan berhasil disimpan ke Supabase!");
    } catch {
      showToast("Koneksi gagal saat menyimpan pengaturan", "error");
    } finally {
      setSavingSettings(false);
    }
  };

  const handleUploadImage = async (
    file: File | undefined,
    onDone: (dataUrl: string) => void
  ) => {
    if (!file) return;
    setUploadingCount((c) => c + 1);
    try {
      const dataUrl = await compressImageToDataUrl(file, 640, 0.7);
      onDone(dataUrl);
      showToast("Gambar siap! Klik Simpan untuk menyimpan ke Supabase.");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal memproses gambar",
        "error"
      );
    } finally {
      setUploadingCount((c) => Math.max(0, c - 1));
    }
  };

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
      router.push("/admin/login");
    } finally {
      setLoggingOut(false);
    }
  };

  const openModuleManager = async (product: AdminProduct) => {
    setManagingProduct(product);
    setLoadingModules(true);
    try {
      const res = await fetch(`/api/admin/modules?productId=${product.id}`);
      const json = await res.json();
      setProductModules(json.modules || []);
    } catch {
      showToast("Gagal memuat modul produk", "error");
    } finally {
      setLoadingModules(false);
    }
  };

  const handleAddModule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!managingProduct || savingModule) return;
    if (modForm.title.trim().length < 2) {
      showToast("Judul modul minimal 2 karakter", "error");
      return;
    }
    setSavingModule(true);
    try {
      const res = await fetch("/api/admin/modules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: managingProduct.id,
          ...modForm,
          title: modForm.title.trim(),
          sortOrder: productModules.length + 1,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "Gagal menambah modul", "error");
        return;
      }
      if (json.module) {
        setProductModules((prev) => [...prev, json.module]);
      }
      showToast("Modul interaktif ditambahkan!");
      setModForm((f) => ({
        ...f,
        title: "",
        description: "",
        contentData: "",
        fileUrl: "",
      }));
    } catch {
      showToast("Koneksi gagal saat menambah modul", "error");
    } finally {
      setSavingModule(false);
    }
  };

  const handleDeleteModule = async (id: string) => {
    if (!managingProduct || busyModuleId) return;
    setBusyModuleId(id);
    try {
      const res = await fetch(`/api/admin/modules?id=${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        showToast("Gagal menghapus modul", "error");
        return;
      }
      setProductModules((prev) => prev.filter((m) => m.id !== id));
      showToast("Modul dihapus");
    } catch {
      showToast("Koneksi gagal saat menghapus modul", "error");
    } finally {
      setBusyModuleId(null);
    }
  };

  const copyTokenLink = (token: string) => {
    const url = `${window.location.origin}/ruang/${token}`;
    navigator.clipboard?.writeText(url);
    showToast("Link Ruang Token disalin! Siap kirim ke WhatsApp pembeli.");
  };

  const buildBuyerWaUrl = (ord: AdminOrder, token: string) => {
    let digits = ord.buyerWhatsapp.replace(/\D/g, "");
    if (digits.startsWith("0")) digits = `62${digits.slice(1)}`;
    const link =
      typeof window !== "undefined"
        ? `${window.location.origin}/ruang/${token}`
        : `/ruang/${token}`;
    const msg = `Halo Kak ${ord.buyerName}, pembayaran pesanan ${ord.orderCode} di ${
      settings.brandName || "Anugerah Digital"
    } sudah kami verifikasi LUNAS.\n\nBerikut link akses produk digitalmu:\n${link}\n\nTerima kasih!`;
    return `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`;
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-[var(--line)] bg-[var(--surface)]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div>
            <h1 className="text-lg font-bold">
              Admin Panel — {settings.brandName || "Anugerah Digital"}
            </h1>
            <p className="text-xs text-[var(--ink-muted)]">{adminEmail}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={refreshAll}
              disabled={refreshing}
              className="neo-btn inline-flex items-center gap-1.5 bg-[var(--surface)] px-3 py-1.5 text-xs font-bold disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
              />
              {refreshing ? "Menyegarkan..." : "Segarkan"}
            </button>
            <Link
              href="/"
              className="neo-btn inline-flex items-center gap-1.5 bg-[var(--surface-2)] px-3 py-1.5 text-xs font-bold"
            >
              <Store className="h-4 w-4" />
              Lihat Toko
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="neo-btn inline-flex items-center gap-1.5 bg-[var(--surface)] px-3 py-1.5 text-xs font-bold text-[var(--danger)] disabled:opacity-60"
            >
              <LogOut className="h-4 w-4" />
              {loggingOut ? "Keluar..." : "Keluar"}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 space-y-6">
        {/* Statistik Ringkas */}
        <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <div className="neo-box-sm p-4">
            <p className="text-xs font-bold text-[var(--ink-muted)]">
              Total Omzet
            </p>
            <p className="mt-1 text-xl font-bold tabular-nums">
              {formatRupiah(stats.totalRevenue)}
            </p>
          </div>
          <div className="neo-box-sm p-4">
            <p className="text-xs font-bold text-[var(--ink-muted)]">
              Pesanan Lunas
            </p>
            <p className="mt-1 text-xl font-bold tabular-nums">
              {stats.paidCount}
            </p>
          </div>
          <div className="neo-box-sm bg-[var(--kuning)] p-4 text-[#111111]">
            <p className="text-xs font-bold">Perlu Verifikasi</p>
            <p className="mt-1 text-xl font-bold tabular-nums">
              {stats.waitingCount}
            </p>
          </div>
          <div className="neo-box-sm p-4">
            <p className="text-xs font-bold text-[var(--ink-muted)]">
              Produk Aktif
            </p>
            <p className="mt-1 text-xl font-bold tabular-nums">
              {products.filter((p) => p.isActive).length}
            </p>
          </div>
        </section>

        {/* Tab Navigasi */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab("orders")}
            className={`neo-btn inline-flex items-center gap-2 px-4 py-2 text-sm font-bold ${
              tab === "orders"
                ? "bg-[var(--kuning)] text-[#111111]"
                : "bg-[var(--surface)]"
            }`}
          >
            <ShoppingCart className="h-4 w-4" />
            Pesanan ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("products")}
            className={`neo-btn inline-flex items-center gap-2 px-4 py-2 text-sm font-bold ${
              tab === "products"
                ? "bg-[var(--kuning)] text-[#111111]"
                : "bg-[var(--surface)]"
            }`}
          >
            <Package className="h-4 w-4" />
            Produk ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("categories")}
            className={`neo-btn inline-flex items-center gap-2 px-4 py-2 text-sm font-bold ${
              tab === "categories"
                ? "bg-[var(--kuning)] text-[#111111]"
                : "bg-[var(--surface)]"
            }`}
          >
            <FolderKanban className="h-4 w-4" />
            Kategori ({categories.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("messages")}
            className={`neo-btn inline-flex items-center gap-2 px-4 py-2 text-sm font-bold ${
              tab === "messages"
                ? "bg-[var(--kuning)] text-[#111111]"
                : "bg-[var(--surface)]"
            }`}
          >
            <Mail className="h-4 w-4" />
            Pesan ({unreadMessages > 0 ? `${unreadMessages} baru` : messages.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("settings")}
            className={`neo-btn inline-flex items-center gap-2 px-4 py-2 text-sm font-bold ${
              tab === "settings"
                ? "bg-[var(--kuning)] text-[#111111]"
                : "bg-[var(--surface)]"
            }`}
          >
            <Settings className="h-4 w-4" />
            Pengaturan Toko
          </button>
        </div>

        {/* TAB: ORDERS */}
        {tab === "orders" && (
          <section className="space-y-3">
            {orders.length === 0 ? (
              <div className="neo-box p-8 text-center">
                <p className="font-bold">Belum ada pesanan masuk</p>
              </div>
            ) : (
              orders.map((ord) => {
                const isBusy = busyOrderId === ord.id;
                return (
                  <div
                    key={ord.id}
                    className="neo-box-sm flex flex-col md:flex-row md:items-center justify-between gap-4 p-4"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold">{ord.orderCode}</span>
                        <span className="rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-0.5 text-xs font-bold uppercase">
                          {ord.paymentStatus}
                        </span>
                        <span className="text-xs text-[var(--ink-muted)]">
                          {formatTanggal(ord.createdAt)}
                        </span>
                      </div>
                      <p className="text-sm font-medium">
                        {ord.buyerName} ({ord.buyerEmail} · {ord.buyerWhatsapp})
                      </p>
                      <p className="text-xs text-[var(--ink-muted)]">
                        Item: {ord.items.map((i) => i.titleSnapshot).join(", ")}
                      </p>
                      {ord.proofUrl && (
                        <p className="text-xs font-bold text-[var(--ink)]">
                          Bukti: {ord.proofUrl}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="mr-2 text-base font-bold tabular-nums">
                        {formatRupiah(ord.totalAmount)}
                      </span>
                      {ord.paymentStatus !== "paid" && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleOrderAction(ord.id, "approve")}
                          className="neo-btn inline-flex items-center gap-1 bg-[#86efac] px-3 py-1.5 text-xs font-bold text-[#111111] disabled:opacity-60"
                        >
                          {isBusy ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          )}
                          {isBusy ? "Memproses..." : "Setujui Lunas"}
                        </button>
                      )}
                      {ord.paymentStatus === "pending" && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleOrderAction(ord.id, "cancel")}
                          className="neo-btn inline-flex items-center gap-1 bg-[var(--surface)] px-3 py-1.5 text-xs font-bold text-[var(--danger)] disabled:opacity-60"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Batalkan
                        </button>
                      )}
                      <Link
                        href={`/akses/${ord.orderCode}?email=${encodeURIComponent(
                          ord.buyerEmail
                        )}`}
                        target="_blank"
                        className="neo-btn inline-flex items-center gap-1 bg-[var(--surface-2)] px-3 py-1.5 text-xs font-bold"
                      >
                        Portal
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                      {ord.accessTokens?.[0]?.token && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              copyTokenLink(ord.accessTokens![0].token)
                            }
                            className="neo-btn inline-flex items-center gap-1 bg-[var(--kuning)] px-3 py-1.5 text-xs font-bold text-[#111111]"
                          >
                            Salin Link Token
                          </button>
                          <a
                            href={buildBuyerWaUrl(
                              ord,
                              ord.accessTokens[0].token
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="neo-btn inline-flex items-center gap-1 bg-[#25D366] px-3 py-1.5 text-xs font-bold text-[#111111]"
                          >
                            Kirim Link ke WA
                          </a>
                        </>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </section>
        )}

        {/* TAB: PRODUCTS */}
        {tab === "products" && (
          <section className="space-y-4">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() =>
                  showProductForm ? setShowProductForm(false) : openAddProduct()
                }
                className="neo-btn inline-flex items-center gap-1.5 bg-[var(--daun)] px-4 py-2 text-sm font-bold text-[#111111]"
              >
                <Plus className="h-4 w-4" />
                {showProductForm ? "Tutup Form" : "Tambah Produk Baru"}
              </button>
            </div>

            {showProductForm && (
              <form
                noValidate
                onSubmit={handleSaveProduct}
                className="neo-box p-5 space-y-4"
              >
                <h2 className="text-lg font-bold">
                  {editingProductId
                    ? "Edit Produk Digital"
                    : "Tambah Produk Digital"}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold mb-1">
                      Judul Produk
                    </label>
                    <input
                      value={form.title}
                      onChange={(e) => {
                        const title = e.target.value;
                        const slug = editingProductId
                          ? form.slug
                          : title
                              .toLowerCase()
                              .replace(/[^a-z0-9]+/g, "-")
                              .replace(/(^-|-$)/g, "");
                        setForm((f) => ({ ...f, title, slug }));
                      }}
                      className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">
                      Slug URL
                    </label>
                    <input
                      value={form.slug}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, slug: e.target.value }))
                      }
                      className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">
                      Kategori
                    </label>
                    <select
                      value={form.categoryId}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, categoryId: e.target.value }))
                      }
                      className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">
                      Format File (PDF, Canva, Sheets, Video)
                    </label>
                    <input
                      value={form.fileType}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, fileType: e.target.value }))
                      }
                      className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">
                      Harga Normal (Rp)
                    </label>
                    <input
                      type="number"
                      value={form.price}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, price: e.target.value }))
                      }
                      className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">
                      Harga Promo (Opsional)
                    </label>
                    <input
                      type="number"
                      value={form.discountPrice}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, discountPrice: e.target.value }))
                      }
                      className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">
                    Link Rahasia Produk (Google Drive / Cloud Storage)
                  </label>
                  <input
                    type="url"
                    value={form.secretFileUrl}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, secretFileUrl: e.target.value }))
                    }
                    placeholder="https://drive.google.com/drive/folders/..."
                    className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-bold">
                    Gambar Cover Produk (Upload dari HP/PC atau tempel URL)
                  </label>
                  <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                    {form.coverUrl && (
                      <img
                        src={form.coverUrl}
                        alt="Preview cover"
                        className="h-16 w-24 rounded-[10px] border border-[var(--border)] object-cover shrink-0"
                      />
                    )}
                    <div className="flex-1 w-full space-y-2">
                      <label className="neo-btn inline-flex cursor-pointer items-center gap-1.5 bg-[var(--langit)] px-3 py-1.5 text-xs font-bold text-[#111111]">
                        <Upload className="h-3.5 w-3.5" />
                        {uploadingCount > 0
                          ? "Memproses gambar..."
                          : "Upload Gambar dari Perangkat"}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            e.target.value = "";
                            handleUploadImage(file, (url) =>
                              setForm((f) => ({ ...f, coverUrl: url }))
                            );
                          }}
                        />
                      </label>
                      <input
                        value={form.coverUrl}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, coverUrl: e.target.value }))
                        }
                        placeholder="Atau tempel URL gambar https://..."
                        className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">
                    Poin Keunggulan (pisahkan dengan tanda |)
                  </label>
                  <input
                    value={form.highlights}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, highlights: e.target.value }))
                    }
                    placeholder="Contoh: 50+ Template|Video Tutorial|Update Gratis"
                    className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">
                    Deskripsi Produk
                  </label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, description: e.target.value }))
                    }
                    className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                  />
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="submit"
                    disabled={savingProduct || uploadingCount > 0}
                    className="neo-btn inline-flex items-center gap-1.5 bg-[var(--kuning)] px-5 py-2.5 text-sm font-bold text-[#111111] disabled:opacity-60"
                  >
                    {savingProduct && (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    )}
                    {savingProduct
                      ? "Menyimpan..."
                      : editingProductId
                      ? "Simpan Perubahan"
                      : "Simpan Produk"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowProductForm(false)}
                    className="neo-btn bg-[var(--surface-2)] px-4 py-2.5 text-sm font-bold"
                  >
                    Batal
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-3">
              {products.map((p) => {
                const isBusy = busyProductId === p.id;
                return (
                  <div
                    key={p.id}
                    className="neo-box-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold">{p.title}</span>
                        <span className="rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-0.5 text-xs font-bold">
                          {p.fileType}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--ink-muted)] mt-1 truncate">
                        Harga: {formatRupiah(p.discountPrice ?? p.price)} · Gudang:{" "}
                        <span className="underline">{p.secretFileUrl}</span>
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => openModuleManager(p)}
                        className="neo-btn inline-flex items-center gap-1 bg-[var(--langit)] px-3 py-1.5 text-xs font-bold text-[#111111]"
                      >
                        Kelola Modul
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditProduct(p)}
                        className="neo-btn inline-flex items-center gap-1 bg-[var(--surface-2)] px-3 py-1.5 text-xs font-bold"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleToggleProduct(p.id, p.isActive)}
                        className={`neo-btn px-3 py-1.5 text-xs font-bold disabled:opacity-60 ${
                          p.isActive
                            ? "bg-[#86efac] text-[#111111]"
                            : "bg-[var(--surface-2)]"
                        }`}
                      >
                        {isBusy
                          ? "..."
                          : p.isActive
                          ? "Aktif"
                          : "Disembunyikan"}
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleDeleteProduct(p.id, p.title)}
                        aria-label={`Hapus ${p.title}`}
                        className="neo-btn inline-flex items-center gap-1 bg-[var(--surface)] px-2.5 py-1.5 text-xs font-bold text-[var(--danger)] disabled:opacity-60"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {managingProduct && (
              <div className="neo-box p-5 space-y-4 mt-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-bold">
                      Kelola Modul Interaktif: {managingProduct.title}
                    </h3>
                    <p className="text-xs text-[var(--ink-muted)]">
                      Susun isi produk per kategori (misal: Paket Worksheet, Kartu Flash, Panduan) agar tampil menarik di Ruang Token.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setManagingProduct(null)}
                    className="neo-btn bg-[var(--surface-2)] px-3 py-1.5 text-xs font-bold"
                  >
                    Tutup
                  </button>
                </div>

                {loadingModules ? (
                  <p className="text-xs font-bold text-[var(--ink-muted)]">
                    Memuat daftar modul...
                  </p>
                ) : (
                  productModules.length > 0 && (
                    <div className="space-y-2">
                      {productModules.map((m) => (
                        <div
                          key={m.id}
                          className="neo-box-sm flex flex-wrap items-center justify-between gap-3 p-3 text-sm"
                        >
                          <div>
                            <span className="rounded-full bg-[var(--surface-2)] px-2 py-0.5 text-xs font-bold mr-2">
                              {m.categoryLabel} ({m.moduleType})
                            </span>
                            <span className="font-bold">{m.title}</span>
                          </div>
                          <button
                            type="button"
                            disabled={busyModuleId === m.id}
                            onClick={() => handleDeleteModule(m.id)}
                            className="neo-btn px-2.5 py-1 text-xs font-bold text-[var(--danger)] disabled:opacity-60"
                          >
                            {busyModuleId === m.id ? "..." : "Hapus"}
                          </button>
                        </div>
                      ))}
                    </div>
                  )
                )}

                <form
                  noValidate
                  onSubmit={handleAddModule}
                  className="space-y-3 border-t border-[var(--border)] pt-4"
                >
                  <p className="text-sm font-bold">Tambah Modul Baru</p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      value={modForm.categoryLabel}
                      onChange={(e) =>
                        setModForm((f) => ({
                          ...f,
                          categoryLabel: e.target.value,
                        }))
                      }
                      placeholder="Kategori (mis: Kartu Flash)"
                      className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                    />
                    <select
                      value={modForm.moduleType}
                      onChange={(e) =>
                        setModForm((f) => ({ ...f, moduleType: e.target.value }))
                      }
                      className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                    >
                      <option value="worksheet">Worksheet / Lembar Kerja</option>
                      <option value="flashcard">Kartu Flash Interaktif</option>
                      <option value="ebook">E-Book / Panduan</option>
                      <option value="drive">File Google Drive</option>
                    </select>
                    <input
                      value={modForm.title}
                      onChange={(e) =>
                        setModForm((f) => ({ ...f, title: e.target.value }))
                      }
                      placeholder="Judul Modul"
                      className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                    />
                  </div>
                  <input
                    value={modForm.description}
                    onChange={(e) =>
                      setModForm((f) => ({ ...f, description: e.target.value }))
                    }
                    placeholder="Deskripsi singkat modul (opsional)"
                    className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                  />
                  <textarea
                    rows={3}
                    value={modForm.contentData}
                    onChange={(e) =>
                      setModForm((f) => ({ ...f, contentData: e.target.value }))
                    }
                    placeholder={
                      modForm.moduleType === "flashcard"
                        ? "Isi kartu per baris dengan format: Sisi Depan | Sisi Belakang"
                        : "Catatan materi / panduan pemakaian (opsional)"
                    }
                    className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                  />
                  <input
                    value={modForm.fileUrl}
                    onChange={(e) =>
                      setModForm((f) => ({ ...f, fileUrl: e.target.value }))
                    }
                    placeholder="Link Google Drive / PDF khusus modul ini (opsional)"
                    className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={savingModule}
                    className="neo-btn inline-flex items-center gap-1.5 bg-[var(--daun)] px-4 py-2 text-xs font-bold text-[#111111] disabled:opacity-60"
                  >
                    {savingModule && (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    )}
                    {savingModule ? "Menambahkan..." : "+ Tambah Modul"}
                  </button>
                </form>
              </div>
            )}
          </section>
        )}

        {/* TAB: CATEGORIES */}
        {tab === "categories" && (
          <section className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            <form
              noValidate
              onSubmit={handleCreateCategory}
              className="md:col-span-5 neo-box p-5 space-y-4"
            >
              <h2 className="text-lg font-bold">Tambah Kategori Baru</h2>
              <div>
                <label className="block text-xs font-bold mb-1">
                  Nama Kategori
                </label>
                <input
                  value={catName}
                  onChange={(e) => {
                    const name = e.target.value;
                    const slug = name
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, "-")
                      .replace(/(^-|-$)/g, "");
                    setCatName(name);
                    setCatSlug(slug);
                  }}
                  placeholder="Contoh: Prompt AI"
                  className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Slug</label>
                <input
                  value={catSlug}
                  onChange={(e) => setCatSlug(e.target.value)}
                  placeholder="prompt-ai"
                  className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={savingCategory}
                className="neo-btn inline-flex items-center gap-1.5 bg-[var(--daun)] px-4 py-2 text-sm font-bold text-[#111111] disabled:opacity-60"
              >
                {savingCategory && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                {savingCategory ? "Menambah..." : "Tambah Kategori"}
              </button>
            </form>

            <div className="md:col-span-7 space-y-3">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="neo-box-sm flex items-center justify-between p-4"
                >
                  <div>
                    <p className="font-bold">{cat.name}</p>
                    <p className="text-xs text-[var(--ink-muted)]">
                      Slug: {cat.slug} · {cat._count?.products ?? 0} produk
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={busyCategoryId === cat.id}
                    onClick={() => handleDeleteCategory(cat.id)}
                    className="neo-btn inline-flex items-center gap-1 bg-[var(--surface)] px-3 py-1.5 text-xs font-bold text-[var(--danger)] disabled:opacity-60"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    {busyCategoryId === cat.id ? "..." : "Hapus"}
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB: MESSAGES */}
        {tab === "messages" && (
          <section className="space-y-3">
            {messages.length === 0 ? (
              <div className="neo-box p-8 text-center">
                <p className="font-bold">
                  Belum ada pesan masuk dari pengunjung
                </p>
              </div>
            ) : (
              messages.map((m) => (
                <div
                  key={m.id}
                  className={`neo-box-sm p-4 space-y-2 ${
                    !m.isRead ? "bg-[var(--soft)]" : ""
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold">{m.name}</span>
                      <span className="text-xs text-[var(--ink-muted)]">
                        ({m.email})
                      </span>
                      <span className="rounded-full border border-[var(--border)] px-2 py-0.5 text-xs font-bold">
                        {m.topic || "umum"}
                      </span>
                    </div>
                    <span className="text-xs text-[var(--ink-muted)]">
                      {formatTanggal(m.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm">{m.message}</p>
                  {!m.isRead && (
                    <button
                      type="button"
                      disabled={busyMessageId === m.id}
                      onClick={() => handleMarkMessageRead(m.id)}
                      className="neo-btn bg-[var(--daun)] px-3 py-1 text-xs font-bold text-[#111111] disabled:opacity-60"
                    >
                      {busyMessageId === m.id
                        ? "Memproses..."
                        : "Tandai Sudah Dibaca"}
                    </button>
                  )}
                </div>
              ))
            )}
          </section>
        )}

        {/* TAB: SETTINGS */}
        {tab === "settings" && (
          <section>
            <form
              noValidate
              onSubmit={handleSaveSettings}
              className="neo-box p-5 sm:p-6 space-y-6 max-w-4xl"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold">
                    Pengaturan Toko, Teks Website &amp; Gambar
                  </h2>
                  <p className="text-xs text-[var(--ink-muted)]">
                    Pilih kategori di bawah, ubah sesuai keinginanmu, lalu klik
                    Simpan sekali saja.
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={savingSettings || uploadingCount > 0}
                  className="neo-btn inline-flex items-center gap-1.5 bg-[var(--kuning)] px-4 py-2 text-xs font-bold text-[#111111] disabled:opacity-60"
                >
                  {savingSettings && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  )}
                  {uploadingCount > 0
                    ? "Memproses gambar..."
                    : savingSettings
                    ? "Menyimpan..."
                    : "Simpan Pengaturan"}
                </button>
              </div>

              {/* Sub-Kategori Pengaturan */}
              <div className="flex flex-wrap gap-2 border-b border-[var(--border)] pb-4">
                {[
                  ["hero", "1. Identitas & Hero"],
                  ["folders", "2. Rak Utama Toko & Warna"],
                  ["about", "3. Tentang & Sistem"],
                  ["payment", "4. Pembayaran & Kontak"],
                ].map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() =>
                      setSettingSubTab(
                        key as "hero" | "folders" | "about" | "payment"
                      )
                    }
                    className={`neo-btn px-3 py-1.5 text-xs font-bold ${
                      settingSubTab === key
                        ? "bg-[var(--daun)] text-[#111111]"
                        : "bg-[var(--surface-2)]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* Bagian 1: Identitas & Hero */}
              {settingSubTab === "hero" && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold mb-1">
                        Nama Brand Toko
                      </label>
                      <input
                        value={settings.brandName}
                        onChange={(e) =>
                          setSettings((s) => ({
                            ...s,
                            brandName: e.target.value,
                          }))
                        }
                        className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">
                        Teks Footer (Slogan Bawah)
                      </label>
                      <input
                        value={settings.footerText}
                        onChange={(e) =>
                          setSettings((s) => ({
                            ...s,
                            footerText: e.target.value,
                          }))
                        }
                        className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1">
                      Judul Besar Hero (Teks Paling Atas Halaman Utama)
                    </label>
                    <input
                      value={settings.heroTitle}
                      onChange={(e) =>
                        setSettings((s) => ({
                          ...s,
                          heroTitle: e.target.value,
                        }))
                      }
                      placeholder="Contoh: Produk digital siap pakai untuk kreator & bisnis"
                      className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                    />
                    <p className="mt-1 text-[11px] text-[var(--ink-muted)]">
                      Teks ini langsung menggantikan judul besar di bagian paling atas halaman utama toko.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1">
                      Subjudul Hero (Paragraf di Bawah Judul Utama)
                    </label>
                    <textarea
                      rows={2}
                      value={settings.heroSubtitle}
                      onChange={(e) =>
                        setSettings((s) => ({
                          ...s,
                          heroSubtitle: e.target.value,
                        }))
                      }
                      placeholder="Jelaskan singkat produk dan keunggulan tokomu"
                      className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                    />
                  </div>

                  {/* 5 Kartu Gambar Kolase Hero */}
                  <div className="space-y-2">
                    <p className="text-xs font-bold">
                      5 Kartu Gambar Kolase di Halaman Utama
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {heroCards.map((card, i) => (
                        <div key={i} className="neo-box-sm p-3 space-y-2">
                          <div className="flex items-center gap-2">
                            <img
                              src={card.imageUrl}
                              alt={card.label}
                              className="h-12 w-12 rounded-[8px] object-cover border border-[var(--border)] shrink-0"
                            />
                            <div className="flex-1 min-w-0 space-y-1">
                              <input
                                value={card.label}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setHeroCards((prev) =>
                                    prev.map((c, idx) =>
                                      idx === i ? { ...c, label: val } : c
                                    )
                                  );
                                }}
                                placeholder="Label kartu"
                                className="w-full rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-xs font-bold"
                              />
                              {(i === 1 || i === 3) && (
                                <input
                                  value={card.sub}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setHeroCards((prev) =>
                                      prev.map((c, idx) =>
                                        idx === i ? { ...c, sub: val } : c
                                      )
                                    );
                                  }}
                                  placeholder="Teks kecil (opsional)"
                                  className="w-full rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-[11px]"
                                />
                              )}
                            </div>
                          </div>
                          <label className="neo-btn inline-flex cursor-pointer items-center gap-1 bg-[var(--surface-2)] px-2.5 py-1 text-[11px] font-bold">
                            <Upload className="h-3 w-3" />
                            Ganti Gambar #{i + 1}
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                e.target.value = "";
                                handleUploadImage(file, (url) =>
                                  setHeroCards((prev) =>
                                    prev.map((c, idx) =>
                                      idx === i ? { ...c, imageUrl: url } : c
                                    )
                                  )
                                );
                              }}
                            />
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Bagian 2: Rak Utama Toko (Dinamis 1–8 Rak + Warna) */}
              {settingSubTab === "folders" && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold">
                        Kelola Rak Utama Toko ({folderCards.length} rak aktif)
                      </p>
                      <p className="text-[11px] text-[var(--ink-muted)]">
                        Kamu bebas menambah rak (maksimal 8), mengatur urutan, mengganti warna, teks, maupun gambarnya. Setelah selesai, klik <strong>Simpan Pengaturan</strong>.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={folderCards.length >= 8}
                      onClick={() => {
                        const nextIdx = folderCards.length;
                        const nextColor =
                          RACK_COLOR_SWATCHES[
                            nextIdx % RACK_COLOR_SWATCHES.length
                          ].hex;
                        setFolderCards((prev) => [
                          ...prev,
                          {
                            color: nextColor,
                            title: `Rak Baru #${nextIdx + 1}`,
                            lead: "Tuliskan deskripsi singkat untuk koleksi produk pada rak ini agar pengunjung langsung paham manfaatnya.",
                            imageUrl: DEFAULT_FOLDER_CARDS[0].imageUrl,
                            items: [
                              ["Format", "Digital Siap Pakai", "Instan"],
                              ["Akses", "HP & Laptop", "Permanen"],
                            ],
                          },
                        ]);
                      }}
                      className="neo-btn inline-flex items-center gap-1.5 bg-[var(--daun)] px-3 py-1.5 text-xs font-bold text-[#111111] disabled:opacity-50"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Tambah Rak Baru
                    </button>
                  </div>

                  <div className="space-y-4">
                    {folderCards.map((fc, i) => {
                      const activeColor =
                        fc.color ||
                        RACK_COLOR_SWATCHES[i % RACK_COLOR_SWATCHES.length].hex;
                      const currentItems =
                        fc.items && fc.items.length > 0
                          ? fc.items
                          : DEFAULT_RACK_ITEMS;
                      return (
                        <div key={i} className="neo-box-sm p-4 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-2">
                            <div className="flex items-center gap-2">
                              <span
                                className="inline-block h-4 w-4 rounded-full border border-black/30"
                                style={{ backgroundColor: activeColor }}
                              />
                              <span className="text-xs font-bold">
                                Rak #{i + 1}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={i === 0}
                                onClick={() =>
                                  setFolderCards((prev) => {
                                    const next = [...prev];
                                    const tmp = next[i - 1];
                                    next[i - 1] = next[i];
                                    next[i] = tmp;
                                    return next;
                                  })
                                }
                                title="Pindah ke atas"
                                className="neo-btn grid h-7 w-7 place-items-center bg-[var(--surface-2)] disabled:opacity-40"
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={i === folderCards.length - 1}
                                onClick={() =>
                                  setFolderCards((prev) => {
                                    const next = [...prev];
                                    const tmp = next[i + 1];
                                    next[i + 1] = next[i];
                                    next[i] = tmp;
                                    return next;
                                  })
                                }
                                title="Pindah ke bawah"
                                className="neo-btn grid h-7 w-7 place-items-center bg-[var(--surface-2)] disabled:opacity-40"
                              >
                                <ArrowDown className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={folderCards.length <= 1}
                                onClick={() => {
                                  if (
                                    !confirm(
                                      `Hapus Rak #${i + 1} "${fc.title}"?`
                                    )
                                  )
                                    return;
                                  setFolderCards((prev) =>
                                    prev.filter((_, idx) => idx !== i)
                                  );
                                }}
                                title="Hapus rak"
                                className="neo-btn inline-flex h-7 items-center gap-1 bg-[var(--surface)] px-2 text-[11px] font-bold text-[var(--danger)] disabled:opacity-40"
                              >
                                <Trash2 className="h-3 w-3" />
                                Hapus
                              </button>
                            </div>
                          </div>

                          <div className="flex flex-col sm:flex-row gap-3 items-start">
                            <img
                              src={fc.imageUrl}
                              alt={fc.title}
                              className="h-20 w-20 rounded-[12px] object-cover border border-[var(--border)] shrink-0"
                            />
                            <div className="flex-1 w-full space-y-2">
                              <input
                                value={fc.title}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setFolderCards((prev) =>
                                    prev.map((c, idx) =>
                                      idx === i ? { ...c, title: val } : c
                                    )
                                  );
                                }}
                                placeholder="Judul Tab Rak"
                                className="w-full rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-sm font-bold"
                              />
                              <textarea
                                rows={3}
                                value={fc.lead}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setFolderCards((prev) =>
                                    prev.map((c, idx) =>
                                      idx === i ? { ...c, lead: val } : c
                                    )
                                  );
                                }}
                                placeholder="Deskripsi singkat isi rak"
                                className="w-full rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs leading-relaxed"
                              />
                            </div>
                          </div>

                          {/* Pilih Warna Rak */}
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[11px] font-bold text-[var(--ink-muted)] mr-1">
                              Warna Rak:
                            </span>
                            {RACK_COLOR_SWATCHES.map((sw) => {
                              const selected =
                                activeColor.toLowerCase() ===
                                sw.hex.toLowerCase();
                              return (
                                <button
                                  key={sw.hex}
                                  type="button"
                                  title={sw.name}
                                  aria-label={`Pilih warna ${sw.name}`}
                                  onClick={() =>
                                    setFolderCards((prev) =>
                                      prev.map((c, idx) =>
                                        idx === i ? { ...c, color: sw.hex } : c
                                      )
                                    )
                                  }
                                  style={{ backgroundColor: sw.hex }}
                                  className={`h-6 w-6 rounded-full cursor-pointer transition-transform ${
                                    selected
                                      ? "scale-110 ring-2 ring-[var(--ink)] ring-offset-2 ring-offset-[var(--surface)]"
                                      : "border border-black/25 hover:scale-105"
                                  }`}
                                />
                              );
                            })}
                            <label
                              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-[11px] font-bold cursor-pointer"
                              title="Pilih warna kustom bebas"
                            >
                              <input
                                type="color"
                                value={
                                  /^#[0-9a-fA-F]{6}$/.test(activeColor)
                                    ? activeColor
                                    : "#86cdf5"
                                }
                                onChange={(e) => {
                                  const hex = e.target.value;
                                  setFolderCards((prev) =>
                                    prev.map((c, idx) =>
                                      idx === i ? { ...c, color: hex } : c
                                    )
                                  );
                                }}
                                className="h-4 w-4 cursor-pointer border-0 bg-transparent p-0"
                              />
                              <span>{activeColor.toUpperCase()}</span>
                            </label>
                          </div>

                          <label className="neo-btn inline-flex cursor-pointer items-center gap-1.5 bg-[var(--langit)] px-3 py-1.5 text-xs font-bold text-[#111111]">
                            <Upload className="h-3.5 w-3.5" />
                            Ganti Gambar Rak #{i + 1}
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                e.target.value = "";
                                handleUploadImage(file, (url) =>
                                  setFolderCards((prev) =>
                                    prev.map((c, idx) =>
                                      idx === i ? { ...c, imageUrl: url } : c
                                    )
                                  )
                                );
                              }}
                            />
                          </label>

                          {/* 2 Baris Spesifikasi Rak */}
                          <div className="space-y-2 border-t border-dashed border-[var(--border)] pt-2">
                            <p className="text-[11px] font-bold text-[var(--ink-muted)]">
                              2 Baris Keterangan di dalam Rak #{i + 1}:
                            </p>
                            {currentItems.map((row, rIdx) => (
                              <div key={rIdx} className="grid grid-cols-3 gap-2">
                                <input
                                  value={row[0]}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setFolderCards((prev) =>
                                      prev.map((c, idx) => {
                                        if (idx !== i) return c;
                                        const nextItems = [
                                          ...(c.items && c.items.length > 0
                                            ? c.items
                                            : DEFAULT_RACK_ITEMS),
                                        ] as Array<[string, string, string]>;
                                        nextItems[rIdx] = [
                                          val,
                                          nextItems[rIdx][1],
                                          nextItems[rIdx][2],
                                        ];
                                        return { ...c, items: nextItems };
                                      })
                                    );
                                  }}
                                  placeholder="Label (mis: Format)"
                                  className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-xs"
                                />
                                <input
                                  value={row[1]}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setFolderCards((prev) =>
                                      prev.map((c, idx) => {
                                        if (idx !== i) return c;
                                        const nextItems = [
                                          ...(c.items && c.items.length > 0
                                            ? c.items
                                            : DEFAULT_RACK_ITEMS),
                                        ] as Array<[string, string, string]>;
                                        nextItems[rIdx] = [
                                          nextItems[rIdx][0],
                                          val,
                                          nextItems[rIdx][2],
                                        ];
                                        return { ...c, items: nextItems };
                                      })
                                    );
                                  }}
                                  placeholder="Sub (mis: PDF / Sheets)"
                                  className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-xs"
                                />
                                <input
                                  value={row[2]}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setFolderCards((prev) =>
                                      prev.map((c, idx) => {
                                        if (idx !== i) return c;
                                        const nextItems = [
                                          ...(c.items && c.items.length > 0
                                            ? c.items
                                            : DEFAULT_RACK_ITEMS),
                                        ] as Array<[string, string, string]>;
                                        nextItems[rIdx] = [
                                          nextItems[rIdx][0],
                                          nextItems[rIdx][1],
                                          val,
                                        ];
                                        return { ...c, items: nextItems };
                                      })
                                    );
                                  }}
                                  placeholder="Nilai (mis: Instan)"
                                  className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-xs font-bold"
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Bagian 3: Tentang Kami & Sistem */}
              {settingSubTab === "about" && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold mb-1">
                        Tag Tentang Kami
                      </label>
                      <input
                        value={settings.aboutTag}
                        onChange={(e) =>
                          setSettings((s) => ({
                            ...s,
                            aboutTag: e.target.value,
                          }))
                        }
                        className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">
                        Gambar Bagian Tentang Kami
                      </label>
                      <div className="flex items-center gap-2">
                        {settings.aboutImageUrl && (
                          <img
                            src={settings.aboutImageUrl}
                            alt="Preview tentang"
                            className="h-10 w-10 rounded-[8px] object-cover border border-[var(--border)]"
                          />
                        )}
                        <label className="neo-btn inline-flex cursor-pointer items-center gap-1 bg-[var(--langit)] px-3 py-1.5 text-xs font-bold text-[#111111]">
                          <Upload className="h-3.5 w-3.5" />
                          Upload Foto
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              e.target.value = "";
                              handleUploadImage(file, (url) =>
                                setSettings((s) => ({
                                  ...s,
                                  aboutImageUrl: url,
                                }))
                              );
                            }}
                          />
                        </label>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1">
                      Paragraf Tentang Kami
                    </label>
                    <textarea
                      rows={3}
                      value={settings.aboutText}
                      onChange={(e) =>
                        setSettings((s) => ({
                          ...s,
                          aboutText: e.target.value,
                        }))
                      }
                      className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold mb-1">
                        Judul Panel Hijau (Sistem)
                      </label>
                      <input
                        value={settings.systemTitle}
                        onChange={(e) =>
                          setSettings((s) => ({
                            ...s,
                            systemTitle: e.target.value,
                          }))
                        }
                        className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">
                        Subjudul Panel Hijau
                      </label>
                      <input
                        value={settings.systemSubtitle}
                        onChange={(e) =>
                          setSettings((s) => ({
                            ...s,
                            systemSubtitle: e.target.value,
                          }))
                        }
                        className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Bagian 4: Pembayaran & Kontak */}
              {settingSubTab === "payment" && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold mb-1">
                      Informasi Rekening / Cara Bayar (Tampil di Portal Pembeli)
                    </label>
                    <textarea
                      rows={2}
                      value={settings.paymentBankInfo}
                      onChange={(e) =>
                        setSettings((s) => ({
                          ...s,
                          paymentBankInfo: e.target.value,
                        }))
                      }
                      className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                    />
                  </div>
                  {/* Upload Gambar QRIS */}
                  <div className="neo-box-sm p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold">
                          Gambar QRIS Pembayaran
                        </p>
                        <p className="text-[11px] text-[var(--ink-muted)]">
                          Akan tampil otomatis di halaman pembayaran pembeli setelah checkout.
                        </p>
                      </div>
                      {settings.qrisImageUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            setSettings((s) => ({ ...s, qrisImageUrl: "" }))
                          }
                          className="neo-btn bg-[var(--surface)] px-2.5 py-1 text-[11px] font-bold text-[var(--danger)]"
                        >
                          Hapus QRIS
                        </button>
                      )}
                    </div>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                      {settings.qrisImageUrl ? (
                        <img
                          src={settings.qrisImageUrl}
                          alt="Preview QRIS"
                          className="h-36 w-36 rounded-[12px] border border-[var(--border)] bg-white object-contain p-1 shrink-0"
                        />
                      ) : (
                        <div className="flex h-24 w-36 items-center justify-center rounded-[12px] border border-dashed border-[var(--border)] bg-[var(--surface-2)] text-[11px] font-bold text-[var(--ink-muted)]">
                          Belum ada QRIS
                        </div>
                      )}
                      <label className="neo-btn inline-flex cursor-pointer items-center gap-1.5 bg-[var(--langit)] px-3 py-2 text-xs font-bold text-[#111111]">
                        <Upload className="h-3.5 w-3.5" />
                        {uploadingCount > 0
                          ? "Memproses..."
                          : settings.qrisImageUrl
                          ? "Ganti Gambar QRIS"
                          : "Upload Gambar QRIS"}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            e.target.value = "";
                            handleUploadImage(file, (url) =>
                              setSettings((s) => ({ ...s, qrisImageUrl: url }))
                            );
                          }}
                        />
                      </label>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold mb-1">
                        Nomor WhatsApp Admin
                      </label>
                      <input
                        value={settings.whatsappAdmin}
                        onChange={(e) =>
                          setSettings((s) => ({
                            ...s,
                            whatsappAdmin: e.target.value,
                          }))
                        }
                        className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">
                        Email Kontak Toko
                      </label>
                      <input
                        type="email"
                        value={settings.contactEmail}
                        onChange={(e) =>
                          setSettings((s) => ({
                            ...s,
                            contactEmail: e.target.value,
                          }))
                        }
                        className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={savingSettings || uploadingCount > 0}
                className="neo-btn inline-flex items-center gap-2 bg-[var(--kuning)] px-6 py-3 text-sm font-bold text-[#111111] disabled:opacity-60"
              >
                {savingSettings && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                {uploadingCount > 0
                  ? "Memproses gambar..."
                  : savingSettings
                  ? "Menyimpan ke Supabase..."
                  : "Simpan Semua Pengaturan"}
              </button>
            </form>
          </section>
        )}
      </main>
    </div>
  );
}
