import { createFileRoute } from "@tanstack/react-router";
import { fetchNewsArticles, getPublicSiteUrl } from "@/lib/api";
import { buildNewsArticlePath } from "@/lib/news-seo";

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
        const siteUrl = getPublicSiteUrl();
        const { articles } = await fetchNewsArticles({ page: 1, limit: 100 });

        type SitemapEntry = {
          loc: string;
          lastmod?: string | undefined;
          changefreq: string;
          priority: string;
        };

        const staticUrls: SitemapEntry[] = [
          { loc: `${siteUrl}/`, changefreq: "daily", priority: "1.0" },
          { loc: `${siteUrl}/news`, changefreq: "daily", priority: "0.9" },
          { loc: `${siteUrl}/leaderboard`, changefreq: "daily", priority: "0.8" },
          { loc: `${siteUrl}/clubs`, changefreq: "daily", priority: "0.8" },
          { loc: `${siteUrl}/security`, changefreq: "weekly", priority: "0.8" },
          { loc: `${siteUrl}/privacy`, changefreq: "monthly", priority: "0.6" },
        ];

        const newsUrls: SitemapEntry[] = articles.map((art) => ({
          loc: `${siteUrl}${buildNewsArticlePath(art)}`,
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
