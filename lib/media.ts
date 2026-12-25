export function isDataUrl(value: string | null | undefined): boolean {
  return typeof value === "string" && value.startsWith("data:image/");
}

export function isMediaProxyUrl(value: string | null | undefined): boolean {
  return typeof value === "string" && value.startsWith("/api/media/");
}

export function toMediaUrl(
  rawUrl: string | null | undefined,
  proxyPath: string,
  version: number | string
): string {
  if (!rawUrl) return "";
  if (isDataUrl(rawUrl)) {
    return `${proxyPath}?v=${version}`;
  }
  return rawUrl;
}

export function parseDataUrl(
  dataUrl: string
): { contentType: string; buffer: Buffer } | null {
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) return null;
  const contentType = match[1];
  const base64Data = match[2];
  return {
    contentType,
    buffer: Buffer.from(base64Data, "base64"),
  };
}

export function rewriteCardImagesJson(
  rawJson: string,
  kind: "hero" | "folder",
  version: number | string
): string {
  if (!rawJson) return "";
  try {
    const parsed = JSON.parse(rawJson);
    if (!Array.isArray(parsed)) return rawJson;
    const rewritten = parsed.map((card, idx) => {
      if (!card || typeof card !== "object") return card;
      return {
        ...card,
        imageUrl: toMediaUrl(
          card.imageUrl,
          `/api/media/${kind}/${idx}`,
          version
        ),
      };
    });
    return JSON.stringify(rewritten);
  } catch {
    return rawJson;
  }
}

export function mergeCardImagesJson(
  incomingJson: string,
  existingJson: string
): string {
  try {
    const incoming = JSON.parse(incomingJson);
    if (!Array.isArray(incoming)) return existingJson;
    let existing: Array<{ imageUrl?: string }> = [];
    try {
      const parsedExisting = JSON.parse(existingJson || "[]");
      if (Array.isArray(parsedExisting)) existing = parsedExisting;
    } catch {
      existing = [];
    }
    const merged = incoming.map((card, idx) => {
      if (!card || typeof card !== "object") return card;
      const incomingUrl =
        typeof card.imageUrl === "string" ? card.imageUrl : "";
      if (!incomingUrl || isMediaProxyUrl(incomingUrl)) {
        const match = incomingUrl.match(/^\/api\/media\/(?:hero|folder)\/(\d+)/);
        const origIdx = match ? Number.parseInt(match[1], 10) : idx;
        return {
          ...card,
          imageUrl: existing[origIdx]?.imageUrl || existing[idx]?.imageUrl || incomingUrl,
        };
      }
      return card;
    });
    return JSON.stringify(merged);
  } catch {
    return existingJson;
  }
}
