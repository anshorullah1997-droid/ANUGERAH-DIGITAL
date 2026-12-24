import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.trim() || "";
    const categorySlug = searchParams.get("category")?.trim() || "";

    const [categories, products] = await Promise.all([
      prisma.category.findMany({
        orderBy: { sortOrder: "asc" },
        select: { id: true, name: true, slug: true },
      }),
      prisma.product.findMany({
        where: {
          isActive: true,
          ...(categorySlug && categorySlug !== "semua"
            ? { category: { slug: categorySlug } }
            : {}),
          ...(q
            ? {
                OR: [
                  { title: { contains: q } },
                  { description: { contains: q } },
                ],
              }
            : {}),
        },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          title: true,
          slug: true,
          description: true,
          highlights: true,
          price: true,
          discountPrice: true,
          fileType: true,
          coverUrl: true,
          deliveryType: true,
          category: {
            select: { id: true, name: true, slug: true },
          },
          // secretFileUrl sengaja TIDAK dipilih agar tidak bocor ke publik
        },
      }),
    ]);

    return NextResponse.json({ categories, products });
  } catch (error) {
    console.error("GET /api/products error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar produk" },
      { status: 500 }
    );
  }
}
