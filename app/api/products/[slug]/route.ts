import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const product = await prisma.product.findFirst({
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
        category: {
          select: { id: true, name: true, slug: true },
        },
        // secretFileUrl TIDAK dikirim sebelum lunas
      },
    });

    if (!product) {
      return NextResponse.json(
        { error: "Produk tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json({ product });
  } catch (error) {
    console.error("GET /api/products/[slug] error:", error);
    return NextResponse.json(
      { error: "Gagal memuat detail produk" },
      { status: 500 }
    );
  }
}
