import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { parseDataUrl } from "@/lib/media";

const CACHE_HEADERS = {
  "Cache-Control": "public, max-age=31536000, immutable",
};

function respondFromRawUrl(rawUrl: string | null | undefined) {
  if (!rawUrl) {
    return new NextResponse("Not found", { status: 404 });
  }
  if (rawUrl.startsWith("http://") || rawUrl.startsWith("https://")) {
    return NextResponse.redirect(rawUrl, { status: 302 });
  }
  const parsed = parseDataUrl(rawUrl);
  if (!parsed) {
    return new NextResponse("Invalid image data", { status: 404 });
  }
  return new NextResponse(new Uint8Array(parsed.buffer), {
    status: 200,
    headers: {
      "Content-Type": parsed.contentType,
      "Content-Length": String(parsed.buffer.byteLength),
      ...CACHE_HEADERS,
    },
  });
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ kind: string; key: string }> }
) {
  try {
    const { kind, key } = await params;

    if (kind === "product") {
      const product = await prisma.product.findUnique({
        where: { id: key },
        select: { coverUrl: true },
      });
      return respondFromRawUrl(product?.coverUrl);
    }

    if (kind === "about") {
      const setting = await prisma.siteSetting.findUnique({
        where: { id: "default" },
        select: { aboutImageUrl: true },
      });
      return respondFromRawUrl(setting?.aboutImageUrl);
    }

    if (kind === "qris") {
      const setting = await prisma.siteSetting.findUnique({
        where: { id: "default" },
        select: { qrisImageUrl: true },
      });
      return respondFromRawUrl(setting?.qrisImageUrl);
    }

    if (kind === "hero" || kind === "folder") {
      const idx = Number.parseInt(key, 10);
      if (!Number.isInteger(idx) || idx < 0 || idx > 20) {
        return new NextResponse("Invalid index", { status: 400 });
      }
      const setting = await prisma.siteSetting.findUnique({
        where: { id: "default" },
        select: {
          heroImagesJson: kind === "hero",
          folderCardsJson: kind === "folder",
        },
      });
      const rawJson =
        kind === "hero" ? setting?.heroImagesJson : setting?.folderCardsJson;
      if (!rawJson) return new NextResponse("Not found", { status: 404 });
      const arr = JSON.parse(rawJson);
      if (!Array.isArray(arr) || !arr[idx]) {
        return new NextResponse("Not found", { status: 404 });
      }
      return respondFromRawUrl(arr[idx].imageUrl);
    }

    return new NextResponse("Not found", { status: 404 });
  } catch (error) {
    console.error("GET /api/media/[kind]/[key] error:", error);
    return new NextResponse("Error loading media", { status: 500 });
  }
}
