import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { toMediaUrl } from "@/lib/media";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;
    const { searchParams } = new URL(request.url);
    const email = searchParams.get("email")?.trim().toLowerCase() || "";

    const [order, setting] = await Promise.all([
      prisma.order.findUnique({
        where: { orderCode: code },
        include: {
          accessTokens: {
            orderBy: { createdAt: "desc" },
            take: 1,
          },
          items: {
            include: {
              product: {
                select: {
                  id: true,
                  slug: true,
                  fileType: true,
                  deliveryType: true,
                  coverUrl: true,
                  updatedAt: true,
                  secretFileUrl: true,
                },
              },
            },
          },
        },
      }),
      prisma.siteSetting.findUnique({ where: { id: "default" } }),
    ]);

    if (!order) {
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan" },
        { status: 404 }
      );
    }

    const isPaid = order.paymentStatus === "paid";
    const emailMatches = email && email === order.buyerEmail.toLowerCase();

    // Masking email pembeli jika belum verifikasi email
    const maskedEmail = order.buyerEmail.replace(
      /(^.)(.*)(@.*)/,
      (_, a, b, c) => `${a}${"*".repeat(Math.min(b.length, 5))}${c}`
    );

    return NextResponse.json({
      order: {
        orderCode: order.orderCode,
        buyerName: order.buyerName,
        buyerEmailMasked: maskedEmail,
        totalAmount: order.totalAmount,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        proofUrl: order.proofUrl,
        paidAt: order.paidAt,
        createdAt: order.createdAt,
        paymentInfo:
          setting?.paymentBankInfo ||
          process.env.PAYMENT_BANK_INFO ||
          "BCA 1234567890 a.n. Anugerah Digital",
        qrisImageUrl: setting?.qrisImageUrl
          ? toMediaUrl(
              setting.qrisImageUrl,
              "/api/media/qris/main",
              setting.updatedAt.getTime()
            )
          : "",
        whatsappAdmin: setting?.whatsappAdmin || "",
        brandName: setting?.brandName || "Anugerah Digital",
      },
      requiresEmailVerification: isPaid && !emailMatches,
      accessToken:
        isPaid && emailMatches ? order.accessTokens[0]?.token ?? null : null,
      items: order.items.map((item) => ({
        id: item.id,
        title: item.titleSnapshot,
        price: item.priceSnapshot,
        fileType: item.product.fileType,
        deliveryType: item.product.deliveryType,
        coverUrl: toMediaUrl(
          item.product.coverUrl,
          `/api/media/product/${item.product.id}`,
          item.product.updatedAt.getTime()
        ),
        // Link Google Drive / file rahasia HANYA dibuka jika lunas DAN email cocok
        accessUrl: isPaid && emailMatches ? item.product.secretFileUrl : null,
      })),
    });
  } catch (error) {
    console.error("GET /api/orders/[code] error:", error);
    return NextResponse.json(
      { error: "Gagal memuat detail pesanan" },
      { status: 500 }
    );
  }
}
