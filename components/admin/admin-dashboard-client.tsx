"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ExternalLink,
  FolderKanban,
  LogOut,
  Mail,
  Package,
  Pencil,
  Plus,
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

interface AdminOrder {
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

interface AdminProduct {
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
  category: { id: string; name: string };
}

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  sortOrder: number;
  _count?: { products: number };
}

interface ContactMsg {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

interface SiteSetting {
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

interface FolderCardSetting {
  title: string;
  lead: string;
  imageUrl: string;
}

const DEFAULT_FOLDER_CARDS: FolderCardSetting[] = [
  {
    title: "E-Book & Panduan",
    lead: "Panduan taktis yang bisa langsung dipraktikkan hari ini, bukan teori panjang.",
    imageUrl:
      "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=75",
  },
  {
    title: "Template Canva",
    lead: "Tinggal duplikasi link, ganti teks & warna brand, langsung siap posting.",
    imageUrl:
      "https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?auto=format&fit=crop&w=800&q=75",
  },
  {
    title: "Spreadsheet & Notion",
    lead: "Sistem pencatatan keuangan, stok, dan konten dengan rumus otomatis.",
    imageUrl:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=75",
  },
];

interface HeroCardSetting {
  label: string;
  sub: string;
  imageUrl: string;
}

const DEFAULT_HERO_CARDS: HeroCardSetting[] = [
  {
    label: "E-Book PDF",
    sub: "",
    imageUrl: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=480&q=75",
  },
  {
    label: "Template Canva",
    sub: "Siap edit 5 menit",
    imageUrl: "https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?auto=format&fit=crop&w=480&q=75",
  },
  {
    label: "Google Sheets",
    sub: "",
    imageUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=520&q=75",
  },
  {
    label: "Video Workshop",
    sub: "Akses Drive permanen",
    imageUrl: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=480&q=75",
  },
  {
    label: "Aset Bisnis",
    sub: "",
    imageUrl: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=480&q=75",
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

export function AdminDashboardClient({ adminEmail }: { adminEmail: string }) {
  const router = useRouter();
  const { showToast } = useCart();

  const [tab, setTab] = useState<
    "orders" | "products" | "categories" | "messages" | "settings"
  >("orders");
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [stats, setStats] = useState({
    totalOrders: 0,
    paidCount: 0,
    waitingCount: 0,
    totalRevenue: 0,
  });
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [messages, setMessages] = useState<ContactMsg[]>([]);
  const [settings, setSettings] = useState<SiteSetting>({
    brandName: "Anugerah Digital",
    heroTitle: "Produk digital untuk kreator & bisnis, siap pakai.",
    heroSubtitle: "",
    heroImagesJson: "",
    folderCardsJson: "",
    aboutTag: "Tentang Anugerah Digital",
    aboutText: "",
    aboutImageUrl: "",
    systemTitle: "Sekali bayar, akses aman",
    systemSubtitle: "",
    footerText: "Aset digital rapi, siap pakai setiap hari.",
    paymentBankInfo: "",
    qrisImageUrl: "",
    whatsappAdmin: "",
    contactEmail: "",
  });
  const [heroCards, setHeroCards] = useState<HeroCardSetting[]>(DEFAULT_HERO_CARDS);
  const [folderCards, setFolderCards] = useState<FolderCardSetting[]>(DEFAULT_FOLDER_CARDS);
  const [settingSubTab, setSettingSubTab] = useState<"hero" | "folders" | "about" | "payment">("hero");
  const [savingSettings, setSavingSettings] = useState(false);
  const [loading, setLoading] = useState(true);

  // Product Add/Edit State
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_PRODUCT_FORM);

  // Category Form State
  const [catName, setCatName] = useState("");
  const [catSlug, setCatSlug] = useState("");

  // Module Manager State
  const [managingProduct, setManagingProduct] = useState<AdminProduct | null>(null);
  const [productModules, setProductModules] = useState<
    Array<{
      id: string;
      categoryLabel: string;
      moduleType: string;
      title: string;
      description: string;
    }>
  >([]);
  const [modForm, setModForm] = useState({
    categoryLabel: "Paket Worksheet",
    moduleType: "worksheet",
    title: "",
    description: "",
    contentData: "",
    fileUrl: "",
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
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
      if (ordJson.stats) setStats(ordJson.stats);
      setProducts(prodJson.products || []);
      setCategories(catJson.categories || prodJson.categories || []);
      setMessages(msgJson.messages || []);
      if (setJson.setting) {
        setSettings(setJson.setting);
        if (setJson.setting.heroImagesJson) {
          try {
            const parsed = JSON.parse(setJson.setting.heroImagesJson);
            if (Array.isArray(parsed) && parsed.length === 5) {
              setHeroCards(parsed);
            }
          } catch {
            // abaikan
          }
        }
        if (setJson.setting.folderCardsJson) {
          try {
            const parsedFolders = JSON.parse(setJson.setting.folderCardsJson);
            if (Array.isArray(parsedFolders) && parsedFolders.length === 3) {
              setFolderCards(parsedFolders);
            }
          } catch {
            // abaikan
          }
        }
      }

      if ((prodJson.categories || [])[0]?.id) {
        setForm((prev) =>
          prev.categoryId
            ? prev
            : { ...prev, categoryId: prodJson.categories[0].id }
        );
      }
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleOrderAction = async (
    orderId: string,
    action: "approve" | "cancel"
  ) => {
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    if (!res.ok) {
      showToast("Gagal memproses pesanan", "error");
      return;
    }
    showToast(
      action === "approve"
        ? "Pesanan disetujui! Akses Google Drive pembeli sudah terbuka."
        : "Pesanan dibatalkan."
    );
    loadAll();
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
    const payload = {
      ...form,
      price: Number(form.price),
      discountPrice: form.discountPrice ? Number(form.discountPrice) : null,
      isActive: true,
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
    showToast(
      editingProductId
        ? "Produk berhasil diperbarui!"
        : "Produk baru berhasil ditambahkan!"
    );
    setShowProductForm(false);
    setEditingProductId(null);
    loadAll();
  };

  const handleToggleProduct = async (productId: string, isActive: boolean) => {
    const res = await fetch(`/api/admin/products/${productId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !isActive }),
    });
    if (!res.ok) {
      showToast("Gagal mengubah status produk", "error");
      return;
    }
    showToast("Status produk diperbarui");
    loadAll();
  };

  const handleDeleteProduct = async (productId: string, title: string) => {
    if (!confirm(`Hapus produk "${title}"?`)) return;
    const res = await fetch(`/api/admin/products/${productId}`, {
      method: "DELETE",
    });
    const json = await res.json();
    if (!res.ok) {
      showToast(json.error || "Gagal menghapus produk", "error");
      return;
    }
    showToast("Produk dihapus");
    loadAll();
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: catName,
        slug: catSlug,
        sortOrder: categories.length + 1,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      showToast(json.error || "Gagal menambah kategori", "error");
      return;
    }
    showToast("Kategori ditambahkan!");
    setCatName("");
    setCatSlug("");
    loadAll();
  };

  const handleDeleteCategory = async (id: string) => {
    const res = await fetch(`/api/admin/categories?id=${id}`, {
      method: "DELETE",
    });
    const json = await res.json();
    if (!res.ok) {
      showToast(json.error || "Gagal menghapus kategori", "error");
      return;
    }
    showToast("Kategori dihapus");
    loadAll();
  };

  const handleMarkMessageRead = async (id: string) => {
    await fetch("/api/admin/messages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    loadAll();
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingSettings) return;
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...settings,
          heroImagesJson: JSON.stringify(heroCards),
          folderCardsJson: JSON.stringify(folderCards),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "Gagal menyimpan pengaturan", "error");
        return;
      }
      showToast("Semua pengaturan berhasil disimpan ke Supabase!");
      loadAll();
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
    try {
      const dataUrl = await compressImageToDataUrl(file, 850, 0.8);
      onDone(dataUrl);
      showToast("Gambar berhasil dimuat!");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal memproses gambar",
        "error"
      );
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
  };

  const openModuleManager = async (product: AdminProduct) => {
    setManagingProduct(product);
    const res = await fetch(`/api/admin/modules?productId=${product.id}`);
    const json = await res.json();
    setProductModules(json.modules || []);
  };

  const handleAddModule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!managingProduct) return;
    const res = await fetch("/api/admin/modules", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: managingProduct.id,
        ...modForm,
        sortOrder: productModules.length + 1,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      showToast(json.error || "Gagal menambah modul", "error");
      return;
    }
    showToast("Modul interaktif ditambahkan!");
    setModForm((f) => ({
      ...f,
      title: "",
      description: "",
      contentData: "",
      fileUrl: "",
    }));
    openModuleManager(managingProduct);
  };

  const handleDeleteModule = async (id: string) => {
    if (!managingProduct) return;
    await fetch(`/api/admin/modules?id=${id}`, { method: "DELETE" });
    showToast("Modul dihapus");
    openModuleManager(managingProduct);
  };

  const copyTokenLink = (token: string) => {
    const url = `${window.location.origin}/ruang/${token}`;
    navigator.clipboard?.writeText(url);
    showToast("Link Ruang Token disalin! Siap kirim ke WhatsApp pembeli.");
  };

  const unreadMessages = messages.filter((m) => !m.isRead).length;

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
          <div className="flex items-center gap-2">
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
              className="neo-btn inline-flex items-center gap-1.5 bg-[var(--surface)] px-3 py-1.5 text-xs font-bold text-[var(--danger)]"
            >
              <LogOut className="h-4 w-4" />
              Keluar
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

        {loading ? (
          <div className="neo-box h-48 animate-pulse bg-[var(--surface-2)]" />
        ) : tab === "orders" ? (
          <section className="space-y-3">
            {orders.length === 0 ? (
              <div className="neo-box p-8 text-center">
                <p className="font-bold">Belum ada pesanan masuk</p>
              </div>
            ) : (
              orders.map((ord) => (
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
                        onClick={() => handleOrderAction(ord.id, "approve")}
                        className="neo-btn inline-flex items-center gap-1 bg-[#86efac] px-3 py-1.5 text-xs font-bold text-[#111111]"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Setujui Lunas
                      </button>
                    )}
                    {ord.paymentStatus === "pending" && (
                      <button
                        type="button"
                        onClick={() => handleOrderAction(ord.id, "cancel")}
                        className="neo-btn inline-flex items-center gap-1 bg-[var(--surface)] px-3 py-1.5 text-xs font-bold text-[var(--danger)]"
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
                      <button
                        type="button"
                        onClick={() =>
                          copyTokenLink(ord.accessTokens![0].token)
                        }
                        className="neo-btn inline-flex items-center gap-1 bg-[var(--kuning)] px-3 py-1.5 text-xs font-bold text-[#111111]"
                      >
                        Salin Link Token
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </section>
        ) : tab === "products" ? (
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
                onSubmit={handleSaveProduct}
                className="neo-box p-5 space-y-4"
              >
                <h2 className="text-lg font-bold">
                  {editingProductId ? "Edit Produk Digital" : "Tambah Produk Digital"}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold mb-1">
                      Judul Produk
                    </label>
                    <input
                      required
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
                    <label className="block text-xs font-bold mb-1">Slug URL</label>
                    <input
                      required
                      value={form.slug}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, slug: e.target.value }))
                      }
                      className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">Kategori</label>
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
                      required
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
                      required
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
                    required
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
                        Upload Gambar dari Perangkat
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleUploadImage(e.target.files?.[0], (url) =>
                              setForm((f) => ({ ...f, coverUrl: url }))
                            )
                          }
                        />
                      </label>
                      <input
                        required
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
                    required
                    rows={3}
                    value={form.description}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, description: e.target.value }))
                    }
                    className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="neo-btn bg-[var(--kuning)] px-5 py-2.5 text-sm font-bold text-[#111111]"
                  >
                    {editingProductId ? "Simpan Perubahan" : "Simpan Produk"}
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
              {products.map((p) => (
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
                      onClick={() => handleToggleProduct(p.id, p.isActive)}
                      className={`neo-btn px-3 py-1.5 text-xs font-bold ${
                        p.isActive
                          ? "bg-[#86efac] text-[#111111]"
                          : "bg-[var(--surface-2)]"
                      }`}
                    >
                      {p.isActive ? "Aktif" : "Disembunyikan"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(p.id, p.title)}
                      aria-label={`Hapus ${p.title}`}
                      className="neo-btn inline-flex items-center gap-1 bg-[var(--surface)] px-2.5 py-1.5 text-xs font-bold text-[var(--danger)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {managingProduct && (
              <div className="neo-box p-5 space-y-4 mt-4">
                <div className="flex items-center justify-between">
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

                {productModules.length > 0 && (
                  <div className="space-y-2">
                    {productModules.map((m) => (
                      <div
                        key={m.id}
                        className="neo-box-sm flex items-center justify-between gap-3 p-3 text-sm"
                      >
                        <div>
                          <span className="rounded-full bg-[var(--surface-2)] px-2 py-0.5 text-xs font-bold mr-2">
                            {m.categoryLabel} ({m.moduleType})
                          </span>
                          <span className="font-bold">{m.title}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteModule(m.id)}
                          className="neo-btn px-2.5 py-1 text-xs font-bold text-[var(--danger)]"
                        >
                          Hapus
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <form onSubmit={handleAddModule} className="space-y-3 border-t border-[var(--border)] pt-4">
                  <p className="text-sm font-bold">Tambah Modul Baru</p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      required
                      value={modForm.categoryLabel}
                      onChange={(e) =>
                        setModForm((f) => ({ ...f, categoryLabel: e.target.value }))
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
                      required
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
                    className="neo-btn bg-[var(--daun)] px-4 py-2 text-xs font-bold text-[#111111]"
                  >
                    + Tambah Modul
                  </button>
                </form>
              </div>
            )}
          </section>
        ) : tab === "categories" ? (
          <section className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleCreateCategory}
              className="md:col-span-5 neo-box p-5 space-y-4"
            >
              <h2 className="text-lg font-bold">Tambah Kategori Baru</h2>
              <div>
                <label className="block text-xs font-bold mb-1">
                  Nama Kategori
                </label>
                <input
                  required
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
                  required
                  value={catSlug}
                  onChange={(e) => setCatSlug(e.target.value)}
                  placeholder="prompt-ai"
                  className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                className="neo-btn bg-[var(--daun)] px-4 py-2 text-sm font-bold text-[#111111]"
              >
                Tambah Kategori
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
                    onClick={() => handleDeleteCategory(cat.id)}
                    className="neo-btn inline-flex items-center gap-1 bg-[var(--surface)] px-3 py-1.5 text-xs font-bold text-[var(--danger)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Hapus
                  </button>
                </div>
              ))}
            </div>

            {managingProduct && (
              <div className="neo-box p-5 space-y-4 mt-4">
                <div className="flex items-center justify-between">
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

                {productModules.length > 0 && (
                  <div className="space-y-2">
                    {productModules.map((m) => (
                      <div
                        key={m.id}
                        className="neo-box-sm flex items-center justify-between gap-3 p-3 text-sm"
                      >
                        <div>
                          <span className="rounded-full bg-[var(--surface-2)] px-2 py-0.5 text-xs font-bold mr-2">
                            {m.categoryLabel} ({m.moduleType})
                          </span>
                          <span className="font-bold">{m.title}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteModule(m.id)}
                          className="neo-btn px-2.5 py-1 text-xs font-bold text-[var(--danger)]"
                        >
                          Hapus
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <form onSubmit={handleAddModule} className="space-y-3 border-t border-[var(--border)] pt-4">
                  <p className="text-sm font-bold">Tambah Modul Baru</p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      required
                      value={modForm.categoryLabel}
                      onChange={(e) =>
                        setModForm((f) => ({ ...f, categoryLabel: e.target.value }))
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
                      required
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
                    className="neo-btn bg-[var(--daun)] px-4 py-2 text-xs font-bold text-[#111111]"
                  >
                    + Tambah Modul
                  </button>
                </form>
              </div>
            )}
          </section>
        ) : tab === "messages" ? (
          <section className="space-y-3">
            {messages.length === 0 ? (
              <div className="neo-box p-8 text-center">
                <p className="font-bold">Belum ada pesan masuk dari pengunjung</p>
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
                    <div className="flex items-center gap-2">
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
                      onClick={() => handleMarkMessageRead(m.id)}
                      className="neo-btn bg-[var(--daun)] px-3 py-1 text-xs font-bold text-[#111111]"
                    >
                      Tandai Sudah Dibaca
                    </button>
                  )}
                </div>
              ))
            )}
          </section>
        ) : (
          <section>
            <form
              onSubmit={handleSaveSettings}
              className="neo-box p-5 sm:p-6 space-y-6 max-w-4xl"
            >
              <div>
                <h2 className="text-lg font-bold">
                  Pengaturan Toko, Teks Website &amp; Gambar
                </h2>
                <p className="text-xs text-[var(--ink-muted)]">
                  Pilih kategori pengaturan di bawah ini, ubah sesuai keinginanmu, lalu klik Simpan di bagian bawah.
                </p>
              </div>

              {/* Sub-Kategori Pengaturan */}
              <div className="flex flex-wrap gap-2 border-b border-[var(--border)] pb-4">
                {[
                  ["hero", "1. Identitas & Hero"],
                  ["folders", "2. Kartu Kategori (Folder)"],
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
              <div
                className={`space-y-4 ${
                  settingSubTab === "hero" ? "block" : "hidden"
                }`}
              >
                <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                  1. Identitas &amp; Bagian Atas (Hero)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold mb-1">
                      Nama Brand Toko
                    </label>
                    <input
                      required
                      value={settings.brandName}
                      onChange={(e) =>
                        setSettings((s) => ({ ...s, brandName: e.target.value }))
                      }
                      className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">
                      Teks Footer (Slogan Bawah)
                    </label>
                    <input
                      required
                      value={settings.footerText}
                      onChange={(e) =>
                        setSettings((s) => ({ ...s, footerText: e.target.value }))
                      }
                      className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">
                    Judul Besar Hero
                  </label>
                  <input
                    required
                    value={settings.heroTitle}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, heroTitle: e.target.value }))
                    }
                    className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">
                    Subjudul Hero
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={settings.heroSubtitle}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, heroSubtitle: e.target.value }))
                    }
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
                      <div
                        key={i}
                        className="neo-box-sm p-3 space-y-2"
                      >
                        <div className="flex items-center gap-2">
                          <img
                            src={card.imageUrl}
                            alt={card.label}
                            className="h-12 w-12 rounded-[8px] object-cover border border-[var(--border)] shrink-0"
                          />
                          <div className="flex-1 min-w-0">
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
                          </div>
                        </div>
                        <label className="neo-btn inline-flex cursor-pointer items-center gap-1 bg-[var(--surface-2)] px-2.5 py-1 text-[11px] font-bold">
                          <Upload className="h-3 w-3" />
                          Ganti Gambar #{i + 1}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleUploadImage(e.target.files?.[0], (url) =>
                                setHeroCards((prev) =>
                                  prev.map((c, idx) =>
                                    idx === i ? { ...c, imageUrl: url } : c
                                  )
                                )
                              )
                            }
                          />
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bagian 2: Kartu Kategori (Sticky Folders) */}
              <div
                className={`space-y-4 ${
                  settingSubTab === "folders" ? "block" : "hidden"
                }`}
              >
                <p className="text-xs text-[var(--ink-muted)]">
                  Ini adalah 3 kartu folder bertumpuk di bagian &ldquo;Empat rak utama di toko kami&rdquo;. Kamu bisa ubah judul, teks, dan gambarnya di sini.
                </p>
                <div className="space-y-4">
                  {folderCards.map((fc, i) => (
                    <div key={i} className="neo-box-sm p-4 space-y-3">
                      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                        <img
                          src={fc.imageUrl}
                          alt={fc.title}
                          className="h-16 w-24 rounded-[10px] object-cover border border-[var(--border)] shrink-0"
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
                            placeholder="Judul Folder"
                            className="w-full rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-sm font-bold"
                          />
                          <input
                            value={fc.lead}
                            onChange={(e) => {
                              const val = e.target.value;
                              setFolderCards((prev) =>
                                prev.map((c, idx) =>
                                  idx === i ? { ...c, lead: val } : c
                                )
                              );
                            }}
                            placeholder="Kalimat singkat isi folder"
                            className="w-full rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs"
                          />
                        </div>
                      </div>
                      <label className="neo-btn inline-flex cursor-pointer items-center gap-1.5 bg-[var(--langit)] px-3 py-1.5 text-xs font-bold text-[#111111]">
                        <Upload className="h-3.5 w-3.5" />
                        Ganti Gambar Folder #{i + 1}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleUploadImage(e.target.files?.[0], (url) =>
                              setFolderCards((prev) =>
                                prev.map((c, idx) =>
                                  idx === i ? { ...c, imageUrl: url } : c
                                )
                              )
                            )
                          }
                        />
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bagian 3: Tentang Kami & Sistem */}
              <div
                className={`space-y-4 ${
                  settingSubTab === "about" ? "block" : "hidden"
                }`}
              >
                <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                  2. Bagian Tentang Kami &amp; Sistem Akses
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold mb-1">
                      Tag Tentang Kami
                    </label>
                    <input
                      value={settings.aboutTag}
                      onChange={(e) =>
                        setSettings((s) => ({ ...s, aboutTag: e.target.value }))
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
                          onChange={(e) =>
                            handleUploadImage(e.target.files?.[0], (url) =>
                              setSettings((s) => ({ ...s, aboutImageUrl: url }))
                            )
                          }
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
                    required
                    value={settings.aboutText}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, aboutText: e.target.value }))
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
                        setSettings((s) => ({ ...s, systemTitle: e.target.value }))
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

              {/* Bagian 4: Pembayaran & Kontak */}
              <div
                className={`space-y-4 ${
                  settingSubTab === "payment" ? "block" : "hidden"
                }`}
              >
                <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                  3. Pembayaran &amp; Kontak
                </h3>
                <div>
                  <label className="block text-xs font-bold mb-1">
                    Informasi Rekening / Cara Bayar (Tampil di Portal Pembeli)
                  </label>
                  <textarea
                    rows={2}
                    required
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
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold mb-1">
                      Nomor WhatsApp Admin
                    </label>
                    <input
                      required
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
                      required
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

              <button
                type="submit"
                disabled={savingSettings}
                className="neo-btn bg-[var(--kuning)] px-6 py-3 text-sm font-bold text-[#111111] disabled:opacity-60"
              >
                {savingSettings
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
