import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { toMediaUrl } from "@/lib/media";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;

    const access = await prisma.accessToken.findUnique({
      where: { token },
      include: {
        order: {
          include: {
            items: {
              include: {
                product: {
                  include: {
                    category: { select: { name: true } },
                    modules: {
                      orderBy: { sortOrder: "asc" },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!access || access.order.paymentStatus !== "paid") {
      return NextResponse.json(
        { error: "Token akses tidak valid atau pesanan belum lunas" },
        { status: 404 }
      );
    }

    if (access.expiresAt && access.expiresAt < new Date()) {
      return NextResponse.json(
        { error: "Masa berlaku token akses sudah berakhir" },
        { status: 403 }
      );
    }

    const products = access.order.items.map((item) => ({
      id: item.product.id,
      title: item.titleSnapshot,
      fileType: item.product.fileType,
      coverUrl: toMediaUrl(
        item.product.coverUrl,
        `/api/media/product/${item.product.id}`,
        item.product.updatedAt.getTime()
      ),
      categoryName: item.product.category.name,
      secretFileUrl: item.product.secretFileUrl,
      modules: item.product.modules.map((m) => ({
        id: m.id,
        categoryLabel: m.categoryLabel,
        moduleType: m.moduleType,
        title: m.title,
        description: m.description,
        contentData: m.contentData,
        fileUrl: m.fileUrl || item.product.secretFileUrl,
      })),
    }));

    return NextResponse.json({
      orderCode: access.order.orderCode,
      buyerName: access.order.buyerName,
      paidAt: access.order.paidAt,
      products,
    });
  } catch (error) {
    console.error("GET /api/ruang/[token] error:", error);
    return NextResponse.json(
      { error: "Gagal membuka ruang akses produk" },
      { status: 500 }
    );
  }
}
