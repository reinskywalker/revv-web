import type { NewsArticle } from "./api-types";

const MAX_SLUG_LENGTH = 72;

const UUID_SUFFIX_REGEX =
  /--([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i;

const STOP_WORDS = new Set([
  "about",
  "after",
  "all",
  "and",
  "are",
  "before",
  "being",
  "between",
  "both",
  "but",
  "can",
  "during",
  "every",
  "for",
  "from",
  "how",
  "into",
  "more",
  "most",
  "new",
  "not",
  "our",
  "out",
  "over",
  "that",
  "the",
  "their",
  "them",
  "then",
  "there",
  "these",
  "this",
  "those",
  "through",
  "under",
  "what",
  "when",
  "where",
  "which",
  "while",
  "with",
  "your",
  "yang",
  "dan",
  "untuk",
  "dari",
  "dengan",
  "atau",
  "pada",
  "dalam",
  "akan",
  "bisa",
  "cara",
  "agar",
  "saat",
  "juga",
  "lebih",
  "oleh",
]);

/**
 * Converts a headline or custom slug into a clean URL slug, truncating long
 * headlines at a word boundary (max 72 chars).
 */
export function slugifyNewsTitle(input: string, maxLength = MAX_SLUG_LENGTH): string {
  const normalized = input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  if (normalized.length <= maxLength) {
    return normalized;
  }

  const sliced = normalized.slice(0, maxLength);
  const lastDash = sliced.lastIndexOf("-");
  if (lastDash >= 16) {
    return sliced.slice(0, lastDash).replace(/-+$/g, "");
  }
  return sliced.replace(/-+$/g, "");
}

/**
 * Extracts `{ year, month, day }` (YYYY/MM/DD) deterministically from an ISO
 * `published_at` timestamp so SSR and client routing match without hydration drift.
 */
export function getNewsDateParts(publishedAt?: string | null): {
  year: string;
  month: string;
  day: string;
} {
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(publishedAt?.trim() ?? "");
  if (isoMatch) {
    return {
      year: isoMatch[1]!,
      month: isoMatch[2]!,
      day: isoMatch[3]!,
    };
  }
  const parsed = publishedAt ? new Date(publishedAt) : new Date();
  const safeDate = Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  const iso = safeDate.toISOString().slice(0, 10);
  return {
    year: iso.slice(0, 4),
    month: iso.slice(5, 7),
    day: iso.slice(8, 10),
  };
}

/**
 * Returns the canonical slug segment for a news article (falling back to
 * slugified title or UUID when the title has no ASCII letters).
 */
export function buildNewsSlugParam(
  article: Pick<NewsArticle, "id" | "slug" | "title">,
): string {
  return (
    (article.slug ? slugifyNewsTitle(article.slug) : "") ||
    slugifyNewsTitle(article.title) ||
    article.id
  );
}

/**
 * Builds the standard news-portal URL path: `/news/YYYY/MM/DD/<slug>`.
 */
export function buildNewsArticlePath(
  article: Pick<NewsArticle, "id" | "slug" | "title" | "published_at">,
): string {
  const { year, month, day } = getNewsDateParts(article.published_at);
  const slug = buildNewsSlugParam(article);
  return `/news/${year}/${month}/${day}/${slug}`;
}

/**
 * Extracts the backend lookup key (supports clean slugs, UUIDs, and legacy `<slug>--<uuid>`).
 */
export function extractNewsLookupKey(slugParam: string): string {
  const trimmed = slugParam.trim();
  const match = UUID_SUFFIX_REGEX.exec(trimmed);
  if (match?.[1]) {
    return match[1];
  }
  return trimmed;
}

/**
 * Automatically derives clean SEO topic tags from article category, title, and summary.
 */
export function generateNewsSeoTags(
  article: Pick<NewsArticle, "category" | "title" | "summary" | "author_name">,
): string[] {
  const tags: string[] = [];
  const seen = new Set<string>();

  const pushTag = (raw: string) => {
    const cleaned = raw.trim();
    const key = cleaned.toLowerCase();
    if (!cleaned || key.length < 3 || seen.has(key)) return;
    seen.add(key);
    tags.push(cleaned);
  };

  if (article.category) {
    pushTag(article.category.toLowerCase());
  }

  const words = `${article.title} ${article.summary}`
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/);

  for (const w of words) {
    if (w.length < 4 || STOP_WORDS.has(w)) continue;
    pushTag(w);
    if (tags.length >= 8) break;
  }

  pushTag("motorcycle");
  pushTag("REVV");
  pushTag("revv.one");

  return tags;
}
