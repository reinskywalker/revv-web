import { createFileRoute } from "@tanstack/react-router";
import { SEED_NEWS_ARTICLES, fetchNewsArticles } from "@/lib/api";
import { buildNewsSlugParam } from "@/lib/news-seo";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const { articles } = await fetchNewsArticles({ page: 1, limit: 100 });
        const sourceArticles = articles.length > 0 ? articles : SEED_NEWS_ARTICLES;

        type SitemapEntry = {
          loc: string;
          lastmod?: string | undefined;
          changefreq: string;
          priority: string;
        };

        const staticUrls: SitemapEntry[] = [
          { loc: "https://revv.one/", changefreq: "daily", priority: "1.0" },
          { loc: "https://revv.one/news", changefreq: "daily", priority: "0.9" },
          { loc: "https://revv.one/leaderboard", changefreq: "daily", priority: "0.8" },
          { loc: "https://revv.one/clubs", changefreq: "daily", priority: "0.8" },
          { loc: "https://revv.one/security", changefreq: "weekly", priority: "0.8" },
          { loc: "https://revv.one/privacy", changefreq: "monthly", priority: "0.6" },
        ];

        const newsUrls: SitemapEntry[] = sourceArticles.map((art) => ({
          loc: `https://revv.one/news/${buildNewsSlugParam(art)}`,
          lastmod: art.published_at ? art.published_at.slice(0, 10) : undefined,
          changefreq: "weekly",
          priority: "0.8",
        }));

        const allUrls: SitemapEntry[] = [...staticUrls, ...newsUrls];
        const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls
  .map(
    (entry) => `  <url>
    <loc>${escapeXml(entry.loc)}</loc>${
      entry.lastmod ? `\n    <lastmod>${escapeXml(entry.lastmod)}</lastmod>` : ""
    }
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`,
  )
  .join("\n")}
</urlset>`;

        return new Response(body, {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=300, s-maxage=900",
          },
        });
      },
    },
  },
});
