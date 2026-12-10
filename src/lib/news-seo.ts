import type { NewsArticle } from "./api-types";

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

export function slugifyNewsTitle(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/**
 * Builds an SEO-friendly, collision-proof URL parameter:
 * `<title-slug>--<uuid>`.
 */
export function buildNewsSlugParam(
  article: Pick<NewsArticle, "id" | "slug" | "title">,
): string {
  const cleanSlug =
    (article.slug ? slugifyNewsTitle(article.slug) : "") ||
    slugifyNewsTitle(article.title);
  if (!cleanSlug) return article.id;
  return `${cleanSlug}--${article.id}`;
}

/**
 * Extracts the backend lookup key (UUID if present as `--<uuid>`, otherwise
 * the raw slug/id parameter).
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
