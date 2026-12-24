import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { createOrderSchema } from "@/lib/validators";
import { generateOrderCode } from "@/lib/format";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data checkout tidak valid" },
        { status: 400 }
      );
    }

    const { buyerName, buyerEmail, buyerWhatsapp, paymentMethod, productIds } =
      parsed.data;

    // Ambil produk asli dari DB dan hitung total di server (anti manipulasi harga klien)
    const uniqueIds = Array.from(new Set(productIds));
    const products = await prisma.product.findMany({
      where: {
        id: { in: uniqueIds },
        isActive: true,
      },
      select: {
        id: true,
        title: true,
        price: true,
        discountPrice: true,
      },
    });

    if (products.length !== uniqueIds.length) {
      return NextResponse.json(
        { error: "Sebagian produk tidak ditemukan atau sudah nonaktif" },
        { status: 400 }
      );
    }

    const totalAmount = products.reduce(
      (sum, p) => sum + (p.discountPrice ?? p.price),
      0
    );

    const orderCode = generateOrderCode();

    const order = await prisma.order.create({
      data: {
        orderCode,
        buyerName,
        buyerEmail: buyerEmail.toLowerCase(),
        buyerWhatsapp,
        totalAmount,
        paymentMethod,
        paymentStatus: "pending",
        items: {
          create: products.map((p) => ({
            productId: p.id,
            titleSnapshot: p.title,
            priceSnapshot: p.discountPrice ?? p.price,
          })),
        },
      },
      select: {
        id: true,
        orderCode: true,
        totalAmount: true,
        paymentMethod: true,
        paymentStatus: true,
      },
    });

    return NextResponse.json(
      {
        order,
        paymentInfo:
          process.env.PAYMENT_BANK_INFO ||
          "Silakan transfer sesuai nominal dan unggah bukti pembayaran.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/orders error:", error);
    return NextResponse.json(
      { error: "Gagal membuat pesanan" },
      { status: 500 }
    );
  }
}
