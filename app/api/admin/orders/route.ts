import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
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

  const paidOrders = orders.filter((o) => o.paymentStatus === "paid");
  const totalRevenue = paidOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const waitingCount = orders.filter(
    (o) => o.paymentStatus === "waiting_verification"
  ).length;

  return NextResponse.json({
    orders,
    stats: {
      totalOrders: orders.length,
      paidCount: paidOrders.length,
      waitingCount,
      totalRevenue,
    },
  });
}
