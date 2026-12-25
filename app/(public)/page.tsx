import React from "react";
import { prisma } from "@/lib/db";
import { AnugrahHome } from "@/components/store/anugerah-home";
import { rewriteCardImagesJson, toMediaUrl } from "@/lib/media";

export const revalidate = 60;

export default async function HomePage() {
  const [categories, productsRaw, setting] = await Promise.all([
    prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true, slug: true },
    }),
    prisma.product.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        title: true,
        slug: true,
        description: true,
        price: true,
        discountPrice: true,
        fileType: true,
        coverUrl: true,
        updatedAt: true,
        category: {
          select: { id: true, name: true, slug: true },
        },
      },
    }),
    prisma.siteSetting.findUnique({ where: { id: "default" } }),
  ]);

  const products = productsRaw.map((p) => ({
    id: p.id,
    title: p.title,
    slug: p.slug,
    description: p.description,
    price: p.price,
    discountPrice: p.discountPrice,
    fileType: p.fileType,
    coverUrl: toMediaUrl(
      p.coverUrl,
      `/api/media/product/${p.id}`,
      p.updatedAt.getTime()
    ),
    category: p.category,
  }));

  const settingVersion = setting ? setting.updatedAt.getTime() : 1;

  return (
    <AnugrahHome
      categories={categories}
      products={products}
      setting={
        setting
          ? {
              brandName: setting.brandName,
              heroTitle: setting.heroTitle,
              heroSubtitle: setting.heroSubtitle,
              heroImagesJson: rewriteCardImagesJson(
                setting.heroImagesJson,
                "hero",
                settingVersion
              ),
              folderCardsJson: rewriteCardImagesJson(
                setting.folderCardsJson,
                "folder",
                settingVersion
              ),
              aboutTag: setting.aboutTag,
              aboutText: setting.aboutText,
              aboutImageUrl: toMediaUrl(
                setting.aboutImageUrl,
                "/api/media/about/main",
                settingVersion
              ),
              systemTitle: setting.systemTitle,
              systemSubtitle: setting.systemSubtitle,
              footerText: setting.footerText,
              contactEmail: setting.contactEmail,
            }
          : undefined
      }
    />
  );
}
