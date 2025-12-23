// src/utils/repliersImages.ts

export type RepliersImageClass = "small" | "medium" | "large";

const CDN_BASE =
  (import.meta.env.VITE_REPLIERS_CDN_BASE_URL as string | undefined) ||
  "https://cdn.repliers.io";

/**
 * Repliers listings can return:
 * - relative paths: "sample/IMG-xxx.jpg"
 * - absolute CDN urls: "https://cdn.repliers.io/sample/IMG-xxx.jpg"
 * - (sometimes) absolute API urls: "https://csr-api.repliers.io/sample/IMG-xxx.jpg"
 *
 * Images must be served from CDN. If we detect csr-api URLs, rewrite to CDN.
 */
function toCdnUrl(raw: string): string {
  const s = String(raw || "").trim();
  if (!s) return "";

  // Absolute URL
  if (/^https?:\/\//i.test(s)) {
    try {
      const u = new URL(s);

      // Rewrite wrong host → CDN host
      // Example:
      //   https://csr-api.repliers.io/sample/IMG-xxx.jpg
      // becomes
      //   https://cdn.repliers.io/sample/IMG-xxx.jpg
      if (u.hostname.includes("csr-api.repliers.io")) {
        return `${CDN_BASE}${u.pathname}`;
      }

      // Already a usable absolute URL (cdn or other)
      return s;
    } catch {
      return "";
    }
  }

  // Relative path from Repliers (sometimes missing leading slash)
  const path = s.startsWith("/") ? s.slice(1) : s;
  return `${CDN_BASE}/${path}`;
}

/**
 * Append ?class=small|medium|large (or &class=...) for dynamic resizing.
 */
function withClass(url: string, imgClass: RepliersImageClass): string {
  if (!url) return url;

  const hasQuery = url.includes("?");
  const alreadyHasClass = /[?&]class=(small|medium|large)\b/i.test(url);
  if (alreadyHasClass) return url;

  return `${url}${hasQuery ? "&" : "?"}class=${imgClass}`;
}

export function normalizeRepliersImages(images: unknown): string[] {
  if (!Array.isArray(images)) return [];

  const out: string[] = [];

  for (const item of images) {
    if (typeof item !== "string") continue;

    const url = toCdnUrl(item);
    if (!url) continue;

    out.push(url);
  }

  // de-dupe while preserving order
  return Array.from(new Set(out));
}

/**
 * Build a primary thumbnail + a hero url, with optional sizing.
 * ListingCard can use primary (small), details can use hero (large).
 */
export function buildRepliersImageSet(
  images: unknown,
  primaryClass: RepliersImageClass = "small",
  heroClass: RepliersImageClass = "large"
): { primary: string | null; hero: string | null; all: string[] } {
  const allBase = normalizeRepliersImages(images);

  if (allBase.length === 0) {
    return { primary: null, hero: null, all: [] };
  }

  const first = allBase[0];

  return {
    primary: withClass(first, primaryClass),
    hero: withClass(first, heroClass),
    all: allBase,
  };
}

export function repliersImageWithClass(
  urlOrPath: string,
  imgClass: RepliersImageClass
): string {
  const base = toCdnUrl(urlOrPath);
  return withClass(base, imgClass);
}
