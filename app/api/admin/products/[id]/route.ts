import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { adminProductSchema } from "@/lib/validators";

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

    if (typeof body.isActive === "boolean" && Object.keys(body).length === 1) {
      const updated = await prisma.product.update({
        where: { id },
        data: { isActive: body.isActive },
      });
      revalidatePath("/");
      return NextResponse.json({ product: updated });
    }

    const parsed = adminProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data produk tidak valid" },
        { status: 400 }
      );
    }

    const updated = await prisma.product.update({
      where: { id },
      data: parsed.data,
      include: { category: { select: { id: true, name: true, slug: true } } },
    });

    revalidatePath("/");
    revalidatePath(`/produk/${updated.slug}`);
    return NextResponse.json({ product: updated });
  } catch (error) {
    console.error("PATCH /api/admin/products/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui produk" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const usedCount = await prisma.orderItem.count({
      where: { productId: id },
    });

    if (usedCount > 0) {
      return NextResponse.json(
        {
          error:
            "Produk sudah pernah dipesan pembeli. Gunakan tombol Sembunyikan agar riwayat order tetap aman.",
        },
        { status: 400 }
      );
    }

    await prisma.product.delete({ where: { id } });
    revalidatePath("/");
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/admin/products/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus produk" },
      { status: 500 }
    );
  }
}
