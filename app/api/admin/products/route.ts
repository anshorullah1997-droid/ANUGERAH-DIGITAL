import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { adminProductSchema } from "@/lib/validators";
import { toMediaUrl } from "@/lib/media";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [productsRaw, categories] = await Promise.all([
    prisma.product.findMany({
      orderBy: { createdAt: "desc" },
      include: { category: { select: { id: true, name: true, slug: true } } },
    }),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  const products = productsRaw.map((p) => ({
    ...p,
    coverUrl: toMediaUrl(
      p.coverUrl,
      `/api/media/product/${p.id}`,
      p.updatedAt.getTime()
    ),
  }));

  return NextResponse.json({ products, categories });
}

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = adminProductSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data produk tidak valid" },
        { status: 400 }
      );
    }

    const existing = await prisma.product.findUnique({
      where: { slug: parsed.data.slug },
    });
    if (existing) {
      return NextResponse.json(
        { error: "Slug produk sudah dipakai, gunakan slug lain" },
        { status: 409 }
      );
    }

    const created = await prisma.product.create({
      data: parsed.data,
      include: { category: { select: { id: true, name: true, slug: true } } },
    });

    revalidatePath("/");
    return NextResponse.json(
      {
        product: {
          ...created,
          coverUrl: toMediaUrl(
            created.coverUrl,
            `/api/media/product/${created.id}`,
            created.updatedAt.getTime()
          ),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/admin/products error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan produk baru" },
      { status: 500 }
    );
  }
}
