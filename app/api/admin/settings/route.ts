import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { siteSettingSchema } from "@/lib/validators";
import {
  isMediaProxyUrl,
  mergeCardImagesJson,
  rewriteCardImagesJson,
  toMediaUrl,
} from "@/lib/media";

function serializeSetting(setting: {
  brandName: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImagesJson: string;
  folderCardsJson: string;
  aboutTag: string;
  aboutText: string;
  aboutImageUrl: string;
  systemTitle: string;
  systemSubtitle: string;
  footerText: string;
  paymentBankInfo: string;
  qrisImageUrl: string;
  whatsappAdmin: string;
  contactEmail: string;
  updatedAt: Date;
}) {
  const v = setting.updatedAt.getTime();
  return {
    brandName: setting.brandName,
    heroTitle: setting.heroTitle,
    heroSubtitle: setting.heroSubtitle,
    heroImagesJson: rewriteCardImagesJson(setting.heroImagesJson, "hero", v),
    folderCardsJson: rewriteCardImagesJson(
      setting.folderCardsJson,
      "folder",
      v
    ),
    aboutTag: setting.aboutTag,
    aboutText: setting.aboutText,
    aboutImageUrl: toMediaUrl(
      setting.aboutImageUrl,
      "/api/media/about/main",
      v
    ),
    systemTitle: setting.systemTitle,
    systemSubtitle: setting.systemSubtitle,
    footerText: setting.footerText,
    paymentBankInfo: setting.paymentBankInfo,
    qrisImageUrl: toMediaUrl(setting.qrisImageUrl, "/api/media/qris/main", v),
    whatsappAdmin: setting.whatsappAdmin,
    contactEmail: setting.contactEmail,
  };
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const setting = await prisma.siteSetting.upsert({
    where: { id: "default" },
    update: {},
    create: { id: "default" },
  });

  return NextResponse.json({ setting: serializeSetting(setting) });
}

export async function PATCH(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = siteSettingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data pengaturan tidak valid" },
        { status: 400 }
      );
    }

    const existing = await prisma.siteSetting.findUnique({
      where: { id: "default" },
    });

    const data = parsed.data;
    const nextHeroJson =
      data.heroImagesJson && existing
        ? mergeCardImagesJson(data.heroImagesJson, existing.heroImagesJson)
        : data.heroImagesJson || existing?.heroImagesJson || "";
    const nextFolderJson =
      data.folderCardsJson && existing
        ? mergeCardImagesJson(data.folderCardsJson, existing.folderCardsJson)
        : data.folderCardsJson || existing?.folderCardsJson || "";
    const nextAboutUrl = isMediaProxyUrl(data.aboutImageUrl)
      ? existing?.aboutImageUrl || data.aboutImageUrl
      : data.aboutImageUrl;
    const nextQrisUrl = isMediaProxyUrl(data.qrisImageUrl)
      ? existing?.qrisImageUrl || ""
      : data.qrisImageUrl;

    const setting = await prisma.siteSetting.upsert({
      where: { id: "default" },
      update: {
        ...data,
        heroImagesJson: nextHeroJson,
        folderCardsJson: nextFolderJson,
        aboutImageUrl: nextAboutUrl,
        qrisImageUrl: nextQrisUrl,
      },
      create: {
        id: "default",
        ...data,
        heroImagesJson: nextHeroJson,
        folderCardsJson: nextFolderJson,
        aboutImageUrl: nextAboutUrl,
        qrisImageUrl: nextQrisUrl,
      },
    });

    revalidatePath("/");
    return NextResponse.json({ setting: serializeSetting(setting) });
  } catch (error) {
    console.error("PATCH /api/admin/settings error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan pengaturan toko" },
      { status: 500 }
    );
  }
}
