import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { toMediaUrl } from "@/lib/media";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const productRaw = await prisma.product.findFirst({
      where: { slug, isActive: true },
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
        updatedAt: true,
        category: {
          select: { id: true, name: true, slug: true },
        },
        // secretFileUrl TIDAK dikirim sebelum lunas
      },
    });

    if (!productRaw) {
      return NextResponse.json(
        { error: "Produk tidak ditemukan" },
        { status: 404 }
      );
    }

    const { updatedAt, ...rest } = productRaw;
    const product = {
      ...rest,
      coverUrl: toMediaUrl(
        rest.coverUrl,
        `/api/media/product/${rest.id}`,
        updatedAt.getTime()
      ),
    };

    return NextResponse.json({ product });
  } catch (error) {
    console.error("GET /api/products/[slug] error:", error);
    return NextResponse.json(
      { error: "Gagal memuat detail produk" },
      { status: 500 }
    );
  }
}
