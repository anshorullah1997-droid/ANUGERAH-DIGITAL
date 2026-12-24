import React from "react";
import { prisma } from "@/lib/db";
import { AnugrahHome } from "@/components/store/anugerah-home";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [categories, products, setting] = await Promise.all([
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
        category: {
          select: { id: true, name: true, slug: true },
        },
      },
    }),
    prisma.siteSetting.findUnique({ where: { id: "default" } }),
  ]);

  return (
    <AnugrahHome
      categories={categories}
      products={products}
      setting={
        setting
          ? {
              brandName: setting.brandName,
              heroSubtitle: setting.heroSubtitle,
              contactEmail: setting.contactEmail,
            }
          : undefined
      }
    />
  );
}
