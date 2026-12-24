import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { z } from "zod";

const moduleSchema = z.object({
  productId: z.string().min(1),
  categoryLabel: z.string().trim().min(2).max(60),
  moduleType: z.enum(["worksheet", "flashcard", "ebook", "drive"]),
  title: z.string().trim().min(2).max(150),
  description: z.string().trim().max(500).optional().default(""),
  contentData: z.string().trim().max(5000).optional().default(""),
  fileUrl: z.string().trim().max(500).optional().default(""),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export async function GET(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const productId = searchParams.get("productId") || "";

  const modules = await prisma.productModule.findMany({
    where: productId ? { productId } : undefined,
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });

  return NextResponse.json({ modules });
}

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = moduleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data modul tidak valid" },
        { status: 400 }
      );
    }

    const created = await prisma.productModule.create({ data: parsed.data });
    return NextResponse.json({ module: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/modules error:", error);
    return NextResponse.json(
      { error: "Gagal menambah modul produk" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "ID modul wajib diisi" }, { status: 400 });
  }

  await prisma.productModule.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
