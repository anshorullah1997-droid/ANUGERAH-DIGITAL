import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { uploadProofSchema } from "@/lib/validators";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;
    const body = await request.json();
    const parsed = uploadProofSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Bukti pembayaran tidak valid" },
        { status: 400 }
      );
    }

    const order = await prisma.order.findUnique({
      where: { orderCode: code },
    });

    if (!order) {
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan" },
        { status: 404 }
      );
    }

    if (order.paymentStatus === "paid") {
      return NextResponse.json(
        { error: "Pesanan ini sudah lunas" },
        { status: 400 }
      );
    }

    const updated = await prisma.order.update({
      where: { orderCode: code },
      data: {
        proofUrl: parsed.data.proofUrl,
        paymentStatus: "waiting_verification",
      },
      select: {
        orderCode: true,
        paymentStatus: true,
        proofUrl: true,
      },
    });

    return NextResponse.json({ order: updated });
  } catch (error) {
    console.error("POST /api/orders/[code]/proof error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan bukti pembayaran" },
      { status: 500 }
    );
  }
}
