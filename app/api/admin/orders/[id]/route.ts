import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { adminOrderActionSchema } from "@/lib/validators";
import crypto from "node:crypto";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await request.json();
    const parsed = adminOrderActionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Aksi pesanan tidak valid" },
        { status: 400 }
      );
    }

    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) {
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan" },
        { status: 404 }
      );
    }

    if (parsed.data.action === "approve") {
      const updated = await prisma.order.update({
        where: { id },
        data: {
          paymentStatus: "paid",
          paidAt: order.paidAt ?? new Date(),
          accessTokens: {
            create: {
              token: crypto.randomBytes(16).toString("hex"),
            },
          },
        },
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
      });
      return NextResponse.json({ order: updated });
    }

    const updated = await prisma.order.update({
      where: { id },
      data: { paymentStatus: "cancelled" },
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
    });
    return NextResponse.json({ order: updated });
  } catch (error) {
    console.error("PATCH /api/admin/orders/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memproses pesanan" },
      { status: 500 }
    );
  }
}
