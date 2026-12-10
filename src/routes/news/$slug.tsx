import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { ArrowLeft, Calendar, Clock, Copy, Hash, Share2, User } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/revv/chrome";
import { RichHtmlContent } from "@/components/revv/RichHtmlContent";
import {
  SEED_NEWS_ARTICLES,
  fetchNewsArticleBySlug,
  resolveMediaUrl,
  type NewsArticle,
} from "@/lib/api";
import {
  buildNewsSlugParam,
  extractNewsLookupKey,
  generateNewsSeoTags,
} from "@/lib/news-seo";
import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/news/$slug")({
  loader: async ({ params }) => {
    const lookupKey = extractNewsLookupKey(params.slug);
    let article = await fetchNewsArticleBySlug(lookupKey);
    if (!article && lookupKey !== params.slug) {
      article = await fetchNewsArticleBySlug(params.slug);
    }
    if (!article) {
      article =
        SEED_NEWS_ARTICLES.find(
          (item) => item.id === lookupKey || item.slug === lookupKey || item.slug === params.slug,
        ) ?? null;
    }
    return { article };
  },
  head: ({ loaderData, params }) => {
    const article = loaderData?.article;
    if (!article) {
      return {
        meta: [
          { title: "Article Not Found — REVV News" },
          { name: "robots", content: "noindex, nofollow" },
        ],
      };
    }

    const canonicalSlug = buildNewsSlugParam(article);
    const canonicalUrl = `https://revv.one/news/${canonicalSlug}`;
    const seoTags = generateNewsSeoTags(article);
    const ogImage =
      resolveMediaUrl(article.cover_image_url || article.thumbnail_url) ||
      "https://revv.one/favicon.ico";

    return {
      meta: [
        { title: `${article.title} — REVV News` },
        { name: "description", content: article.summary },
        { name: "keywords", content: seoTags.join(", ") },
        { name: "author", content: article.author_name },
        { property: "og:site_name", content: "REVV" },
        { property: "og:type", content: "article" },
        { property: "og:title", content: article.title },
        { property: "og:description", content: article.summary },
        { property: "og:url", content: canonicalUrl },
        { property: "og:image", content: ogImage },
        { property: "article:published_time", content: article.published_at },
        { property: "article:section", content: article.category },
        ...seoTags.slice(0, 6).map((tag) => ({
          property: "article:tag",
          content: tag,
        })),
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: article.title },
        { name: "twitter:description", content: article.summary },
        { name: "twitter:image", content: ogImage },
      ],
      links: [
        {
          rel: "canonical",
          href: params.slug === canonicalSlug ? canonicalUrl : canonicalUrl,
        },
      ],
    };
  },
  component: NewsArticleDetailPage,
});

function NewsArticleDetailPage() {
  const { article } = Route.useLoaderData();
  const { isAuthenticated } = useAuth();

  if (!article) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <SiteHeader />
        <main className="panel flex flex-1 items-center justify-center px-6 py-32">
          <div className="max-w-md text-center">
            <p className="eyebrow-panel text-primary">404 — Dispatch Not Found</p>
            <h1 className="display-heading-panel mt-3 text-3xl">Article Not Found</h1>
            <p className="mt-3 text-sm text-panel-muted">
              This story may have been moved or removed by the REVV Garage Desk.
            </p>
            <Link to="/news" className="btn-primary mt-6 inline-flex">
              <ArrowLeft className="size-4" />
              Back to Motorcycle News
            </Link>
          </div>
        </main>
        <SiteFooter />
      </div>
    );
  }

  const canonicalUrl = `https://revv.one/news/${buildNewsSlugParam(article)}`;
  const seoTags = generateNewsSeoTags(article);
  const heroImage = resolveMediaUrl(article.cover_image_url || article.thumbnail_url);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title,
    description: article.summary,
    datePublished: article.published_at,
    author: {
      "@type": "Person",
      name: article.author_name,
    },
    publisher: {
      "@type": "Organization",
      name: "REVV",
      url: "https://revv.one",
    },
    mainEntityOfPage: canonicalUrl,
    ...(heroImage ? { image: [heroImage] } : {}),
    keywords: seoTags.join(", "),
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(canonicalUrl);
      toast.success("Article URL copied");
    } catch {
      toast.error("Could not copy URL");
    }
  };

  const handleShare = async () => {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: article.title,
          text: article.summary,
          url: canonicalUrl,
        });
        return;
      } catch {
        // Fallback to clipboard copy if user cancels or share fails
      }
    }
    await handleCopyUrl();
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <main className="panel flex-1">
        <article
          className={cn(
            "mx-auto w-full max-w-3xl px-4 sm:px-6",
            isAuthenticated ? "pt-8 pb-20" : "pt-28 pb-24",
          )}
        >
          {/* Breadcrumb & Share Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              to="/news"
              className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-panel-muted transition-colors hover:text-primary"
            >
              <ArrowLeft className="size-4" />
              Back to Motorcycle News
            </Link>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void handleCopyUrl()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-panel-border bg-panel-card px-3 py-1.5 font-mono text-xs font-semibold text-panel-muted transition-colors hover:text-panel-fg"
              >
                <Copy className="size-3.5" />
                Copy Link
              </button>
              <button
                type="button"
                onClick={() => void handleShare()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 font-mono text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                <Share2 className="size-3.5" />
                Share
              </button>
            </div>
          </div>

          {/* Category & Reading Time */}
          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <span className="rounded bg-primary px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider text-primary-foreground">
              {article.category}
            </span>
            <span className="flex items-center gap-1 font-mono text-xs text-panel-muted">
              <Clock className="size-3.5" />
              {article.reading_time_minutes} min read
            </span>
          </div>

          {/* Headline & Summary */}
          <h1 className="display-heading-panel mt-4 text-3xl leading-tight md:text-4xl">
            {article.title}
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-panel-muted">{article.summary}</p>

          {/* Author & Date */}
          <div className="mt-6 flex flex-wrap items-center gap-3 border-y border-panel-border/70 py-3.5 font-mono text-xs text-panel-muted">
            <span className="inline-flex items-center gap-1.5">
              <User className="size-3.5 text-primary" />
              <strong className="text-panel-fg">{article.author_name}</strong>
            </span>
            <span>•</span>
            <time dateTime={article.published_at} className="inline-flex items-center gap-1.5">
              <Calendar className="size-3.5" />
              {new Date(article.published_at).toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </time>
          </div>

          {/* Hero Cover Image */}
          {heroImage && (
            <div className="mt-6 overflow-hidden rounded-2xl border border-panel-border/70 bg-card shadow-md">
              <img
                src={heroImage}
                alt={article.title}
                className="max-h-[420px] w-full object-cover"
              />
            </div>
          )}

          {/* Body Content */}
          <div className="mt-8">
            <RichHtmlContent html={article.content} variant="dark" />
          </div>

          {/* Auto-generated SEO Tags */}
          <div className="mt-10 border-t border-panel-border/70 pt-6">
            <p className="mb-3 font-mono text-[11px] font-bold uppercase tracking-widest text-panel-muted">
              Topics & Tags
            </p>
            <div className="flex flex-wrap gap-2">
              {seoTags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 rounded-full border border-panel-border bg-panel-card px-3 py-1 font-mono text-xs text-panel-muted"
                >
                  <Hash className="size-3 text-primary" />
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </article>
      </main>

      <SiteFooter />
    </div>
  );
}
