import { getPublicSiteUrl } from "./api-core";

export const DEFAULT_OG_IMAGE_PATH = "/showcase/18056343-5198-4f15-9428-247cbb185a0c.jpg";
export const SITE_NAME = "REVV";
export const SITE_TAGLINE = "Friendly Neighborhood Riding Companion";

export interface PageSeoOptions {
  /** Page title (already formatted or short title). */
  title: string;
  /** Concise meta description (ideally 120–160 chars). */
  description: string;
  /** Route path starting with "/" (e.g. "/leaderboard", "/clubs/123"). */
  path: string;
  /** Optional comma-separated SEO keywords. */
  keywords?: string;
  /** Open Graph type (defaults to "website"). */
  ogType?: "website" | "article" | "profile";
  /** Optional absolute or site-relative OG image URL. */
  image?: string;
  /** Optional alt text for OG/Twitter image. */
  imageAlt?: string;
  /** Mark private/auth pages as noindex, nofollow without blocking robots.txt. */
  noIndex?: boolean;
  /** Optional JSON-LD structured data object(s) to inject for this route. */
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>;
}

export function buildCanonicalUrl(path: string): string {
  const base = getPublicSiteUrl().replace(/\/+$/, "");
  if (!path || path === "/") return `${base}/`;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalized.replace(/\/+$/, "")}`;
}

export function resolveAbsoluteSeoImage(image?: string): string {
  const base = getPublicSiteUrl().replace(/\/+$/, "");
  const raw = (image || "").trim();
  if (!raw) return `${base}${DEFAULT_OG_IMAGE_PATH}`;
  if (raw.startsWith("http://") || raw.startsWith("https://")) return raw;
  return `${base}${raw.startsWith("/") ? raw : `/${raw}`}`;
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; path: string }>,
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: buildCanonicalUrl(item.path),
    })),
  };
}

/**
 * Generates consistent, search-engine-optimized TanStack Router `head()` output:
 * - Unique canonical URL (prevents duplicate-content collapse onto "/")
 * - Explicit robots directives (`index, follow, max-image-preview:large` or `noindex, nofollow`)
 * - Full Open Graph & Twitter Card tags with guaranteed image fallback
 * - Optional per-route JSON-LD structured data
 */
export function buildPageSeo(options: PageSeoOptions) {
  const canonicalUrl = buildCanonicalUrl(options.path);
  const ogImage = resolveAbsoluteSeoImage(options.image);
  const imageAlt = options.imageAlt || `${options.title} — ${SITE_NAME}`;
  const robots = options.noIndex
    ? "noindex, nofollow"
    : "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1";

  const meta: Array<Record<string, string>> = [
    { title: options.title },
    { name: "description", content: options.description },
    { name: "robots", content: robots },
    { property: "og:site_name", content: SITE_NAME },
    { property: "og:locale", content: "en_US" },
    { property: "og:type", content: options.ogType || "website" },
    { property: "og:title", content: options.title },
    { property: "og:description", content: options.description },
    { property: "og:url", content: canonicalUrl },
    { property: "og:image", content: ogImage },
    { property: "og:image:alt", content: imageAlt },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: options.title },
    { name: "twitter:description", content: options.description },
    { name: "twitter:image", content: ogImage },
    { name: "twitter:image:alt", content: imageAlt },
  ];

  if (options.keywords) {
    meta.push({ name: "keywords", content: options.keywords });
  }

  const scripts: Array<{ type: string; children: string }> = [];
  if (options.jsonLd) {
    const payloads = Array.isArray(options.jsonLd) ? options.jsonLd : [options.jsonLd];
    for (const payload of payloads) {
      scripts.push({
        type: "application/ld+json",
        children: JSON.stringify(payload).replace(/</g, "\\u003c"),
      });
    }
  }

  return {
    meta,
    links: [{ rel: "canonical", href: canonicalUrl }],
    ...(scripts.length > 0 ? { scripts } : {}),
  };
}
