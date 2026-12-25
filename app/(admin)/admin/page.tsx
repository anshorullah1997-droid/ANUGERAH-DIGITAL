import React from "react";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { rewriteCardImagesJson, toMediaUrl } from "@/lib/media";
import { AdminDashboardClient } from "@/components/admin/admin-dashboard-client";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const [ordersRaw, productsRaw, categoriesRaw, messagesRaw, settingRaw] =
    await Promise.all([
      prisma.order.findMany({
        orderBy: { createdAt: "desc" },
        include: {
          accessTokens: {
            orderBy: { createdAt: "desc" },
            take: 1,
            select: { token: true },
          },
          items: {
            select: {
              id: true,
              titleSnapshot: true,
              priceSnapshot: true,
            },
          },
        },
      }),
      prisma.product.findMany({
        orderBy: { createdAt: "desc" },
        include: {
          category: { select: { id: true, name: true, slug: true } },
        },
      }),
      prisma.category.findMany({
        orderBy: { sortOrder: "asc" },
        include: { _count: { select: { products: true } } },
      }),
      prisma.contactMessage.findMany({
        orderBy: { createdAt: "desc" },
      }),
      prisma.siteSetting.upsert({
        where: { id: "default" },
        update: {},
        create: { id: "default" },
      }),
    ]);

  const initialOrders = ordersRaw.map((o) => ({
    id: o.id,
    orderCode: o.orderCode,
    buyerName: o.buyerName,
    buyerEmail: o.buyerEmail,
    buyerWhatsapp: o.buyerWhatsapp,
    totalAmount: o.totalAmount,
    paymentMethod: o.paymentMethod,
    paymentStatus: o.paymentStatus,
    proofUrl: o.proofUrl,
    createdAt: o.createdAt.toISOString(),
    accessTokens: o.accessTokens,
    items: o.items,
  }));

  const initialProducts = productsRaw.map((p) => ({
    id: p.id,
    categoryId: p.categoryId,
    title: p.title,
    slug: p.slug,
    description: p.description,
    highlights: p.highlights,
    price: p.price,
    discountPrice: p.discountPrice,
    fileType: p.fileType,
    coverUrl: toMediaUrl(
      p.coverUrl,
      `/api/media/product/${p.id}`,
      p.updatedAt.getTime()
    ),
    deliveryType: p.deliveryType,
    secretFileUrl: p.secretFileUrl,
    isActive: p.isActive,
    category: p.category,
  }));

  const initialCategories = categoriesRaw.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    sortOrder: c.sortOrder,
    _count: c._count,
  }));

  const initialMessages = messagesRaw.map((m) => ({
    id: m.id,
    name: m.name,
    email: m.email,
    topic: m.topic,
    message: m.message,
    isRead: m.isRead,
    createdAt: m.createdAt.toISOString(),
  }));

  const settingVersion = settingRaw.updatedAt.getTime();
  const initialSetting = {
    brandName: settingRaw.brandName,
    heroTitle: settingRaw.heroTitle,
    heroSubtitle: settingRaw.heroSubtitle,
    heroImagesJson: rewriteCardImagesJson(
      settingRaw.heroImagesJson,
      "hero",
      settingVersion
    ),
    folderCardsJson: rewriteCardImagesJson(
      settingRaw.folderCardsJson,
      "folder",
      settingVersion
    ),
    aboutTag: settingRaw.aboutTag,
    aboutText: settingRaw.aboutText,
    aboutImageUrl: toMediaUrl(
      settingRaw.aboutImageUrl,
      "/api/media/about/main",
      settingVersion
    ),
    systemTitle: settingRaw.systemTitle,
    systemSubtitle: settingRaw.systemSubtitle,
    footerText: settingRaw.footerText,
    paymentBankInfo: settingRaw.paymentBankInfo,
    qrisImageUrl: toMediaUrl(
      settingRaw.qrisImageUrl,
      "/api/media/qris/main",
      settingVersion
    ),
    whatsappAdmin: settingRaw.whatsappAdmin,
    contactEmail: settingRaw.contactEmail,
  };

  return (
    <AdminDashboardClient
      adminEmail={session.email}
      initialData={{
        orders: initialOrders,
        products: initialProducts,
        categories: initialCategories,
        messages: initialMessages,
        setting: initialSetting,
      }}
    />
  );
}
